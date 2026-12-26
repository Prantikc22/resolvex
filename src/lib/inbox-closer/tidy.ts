import "server-only";
import { executeTool } from "@/lib/integrations/composio";
import { HttpError } from "@/lib/server/http";
import type { RequestContext } from "@/lib/server/context";
import { consume, refund } from "@/lib/server/usage";
import type { MailProvider } from "@/lib/inbox-closer/mail";
import { oneClickUnsubscribe } from "@/lib/inbox-closer/one-click";
import { INBOX_CLOSER } from "@/lib/inbox-closer/policy";
import { ARCHIVABLE, GROUP_KEYS, groupOf, labelName, parseUnsubscribe, unsubscribeLink, type GroupKey, type Unsubscribe } from "@/lib/inbox-closer/tidy-rules";

type Raw = Record<string, unknown>;
type Mail = { id: string; threadId: string; email: string | null; name: string | null; subject: string; labels: string[] };

export type TidyGroup = { provider: MailProvider; group: GroupKey; ids: string[]; samples: string[]; canArchive: boolean };
export type TidySender = { provider: MailProvider; email: string; name: string; count: number; latestId: string; subject: string; inboxIds: string[] };

function address(raw: unknown) {
  const text = String(raw ?? "");
  const match = text.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  return match ? { name: match[1].trim() || null, email: match[2].trim().toLowerCase() } : { name: null, email: text.trim().toLowerCase() || null };
}

async function gmail(ctx: RequestContext, query: string, max: number): Promise<Mail[]> {
  const data = await executeTool({ ...ctx, toolkit: "gmail", tool: "GMAIL_FETCH_EMAILS", arguments: { user_id: "me", query, max_results: max, include_payload: false, verbose: false } });
  return ((data.messages ?? []) as Raw[]).map((m) => ({
    id: String(m.messageId ?? ""),
    threadId: String(m.threadId ?? ""),
    ...address(m.sender),
    subject: String(m.subject ?? "").slice(0, 200),
    labels: (m.labelIds as string[] | undefined) ?? [],
  })).filter((m) => m.id);
}

async function outlook(ctx: RequestContext, max: number): Promise<Mail[]> {
  const data = await executeTool({
    ...ctx,
    toolkit: "outlook",
    tool: "OUTLOOK_LIST_MESSAGES",
    arguments: { folder: "inbox", top: max, select: ["id", "conversationId", "subject", "from", "categories"], orderby: ["receivedDateTime desc"] },
  });
  return ((data.value ?? data.messages ?? []) as Raw[]).map((m) => {
    const from = (m.from as { emailAddress?: { name?: string; address?: string } } | undefined)?.emailAddress;
    return { id: String(m.id ?? ""), threadId: String(m.conversationId ?? ""), email: from?.address?.toLowerCase() ?? null, name: from?.name ?? null, subject: String(m.subject ?? "").slice(0, 200), labels: (m.categories as string[] | undefined) ?? [] };
  }).filter((m) => m.id);
}

async function connected(ctx: RequestContext) {
  const { data } = await ctx.db.from("integrations").select("toolkit").eq("workspace_id", ctx.workspaceId).eq("user_id", ctx.userId).eq("status", "active").in("toolkit", ["gmail", "outlook"]);
  return (data ?? []).map((r) => r.toolkit as MailProvider);
}

/** Runs metered mailbox work, giving the allowance back if it fails. */
async function metered<T>(ctx: RequestContext, feature: string, work: () => Promise<T>) {
  await consume(ctx, "actions", 1, feature);
  try {
    return await work();
  } catch (error) {
    await refund(ctx, "actions", 1);
    throw error;
  }
}

/** Shows what sorting would do and who sends the most bulk mail. Changes nothing. */
export async function previewTidy(ctx: RequestContext): Promise<{ groups: TidyGroup[]; senders: TidySender[] }> {
  const providers = await connected(ctx);
  if (!providers.length) throw new HttpError(409, "Connect Gmail or Outlook first.", "not_connected");
  return metered(ctx, "inbox_tidy_preview", async () => {
    const [{ data: loops }, { data: gone }] = await Promise.all([
      ctx.db.from("inbox_items").select("provider,thread_id,direction").eq("user_id", ctx.userId).eq("workspace_id", ctx.workspaceId).in("status", ["open", "drafted"]),
      ctx.db.from("inbox_unsubscribes").select("provider,sender_email").eq("user_id", ctx.userId),
    ]);
    const loopOf = new Map((loops ?? []).map((l) => [`${l.provider}:${l.thread_id}`, l.direction as "you_owe" | "owed_to_you"]));
    const left = new Set((gone ?? []).map((g) => `${g.provider}:${g.sender_email}`));
    const groups: TidyGroup[] = [];
    const senders = new Map<string, TidySender>();

    for (const provider of providers) {
      const sorted = GROUP_KEYS.map((g) => `-label:${labelName(g).toLowerCase().replace(/[/ ]/g, "-")}`).join(" ");
      const [inbox, bulk] =
        provider === "gmail"
          ? await Promise.all([
              gmail(ctx, `in:inbox newer_than:30d ${sorted}`, INBOX_CLOSER.tidyMessages),
              gmail(ctx, "newer_than:60d unsubscribe {category:promotions category:social category:forums category:updates}", INBOX_CLOSER.tidyMessages),
            ])
          : await outlook(ctx, INBOX_CLOSER.tidyMessages).then((m) => [m, m]);

      const byGroup = new Map<GroupKey, Mail[]>();
      for (const m of inbox) {
        // Never overwrite categories someone already set in Outlook.
        if (provider === "outlook" && m.labels.length) continue;
        const group = groupOf({ ...m, loop: loopOf.get(`${provider}:${m.threadId}`) });
        if (group) byGroup.set(group, [...(byGroup.get(group) ?? []), m]);
      }
      for (const group of GROUP_KEYS) {
        const list = byGroup.get(group);
        if (list?.length)
          groups.push({ provider, group, ids: list.map((m) => m.id), samples: [...new Set(list.map((m) => m.name ?? m.email ?? ""))].filter(Boolean).slice(0, 3), canArchive: provider === "gmail" && ARCHIVABLE.includes(group) });
      }
      for (const m of bulk) {
        if (!m.email || left.has(`${provider}:${m.email}`)) continue;
        if (provider === "outlook" && !["newsletters", "notifications"].includes(groupOf({ ...m, labels: [] }) ?? "")) continue;
        const key = `${provider}:${m.email}`;
        const s = senders.get(key) ?? { provider, email: m.email, name: m.name ?? m.email, count: 0, latestId: m.id, subject: m.subject, inboxIds: [] };
        s.count++;
        if (provider === "gmail" && m.labels.includes("INBOX")) s.inboxIds.push(m.id);
        senders.set(key, s);
      }
    }
    return { groups, senders: [...senders.values()].sort((a, b) => b.count - a.count).slice(0, INBOX_CLOSER.tidySenders) };
  });
}

async function modifyGmail(ctx: RequestContext, ids: string[], add: string[], remove: string[]) {
  await executeTool({ ...ctx, toolkit: "gmail", tool: "GMAIL_BATCH_MODIFY_MESSAGES", arguments: { userId: "me", messageIds: ids, ...(add.length ? { addLabelIds: add } : {}), ...(remove.length ? { removeLabelIds: remove } : {}) } });
}

async function gmailLabelId(ctx: RequestContext, group: GroupKey, create: boolean) {
  const name = labelName(group);
  const data = await executeTool({ ...ctx, toolkit: "gmail", tool: "GMAIL_LIST_LABELS", arguments: { user_id: "me" } });
  const found = ((data.labels ?? []) as { id?: string; name?: string }[]).find((l) => l.name?.toLowerCase() === name.toLowerCase());
  if (found?.id) return found.id;
  if (!create) return null;
  const made = await executeTool({ ...ctx, toolkit: "gmail", tool: "GMAIL_CREATE_LABEL", arguments: { user_id: "me", label_name: name, label_list_visibility: "labelShow", message_list_visibility: "show" } });
  const id = made.id ?? (made.label as Raw | undefined)?.id;
  if (!id) throw new HttpError(502, "Gmail didn't create the label. Nothing was changed.", "integration_error");
  return String(id);
}

async function categorise(ctx: RequestContext, ids: string[], categories: string[]) {
  let changed = 0;
  for (let i = 0; i < ids.length; i += 20) {
    const data = await executeTool({ ...ctx, toolkit: "outlook", tool: "OUTLOOK_BATCH_UPDATE_MESSAGES", arguments: { updates: ids.slice(i, i + 20).map((message_id) => ({ message_id, patch: { categories } })) } });
    changed += Number(data.total_succeeded ?? 0);
  }
  if (!changed) throw new HttpError(502, "Outlook didn't change those emails. Try again.", "integration_error");
  return changed;
}

/** Labels one group (and optionally archives it in Gmail), or puts it back. */
export async function sortGroup(ctx: RequestContext, input: { provider: MailProvider; group: GroupKey; ids: string[]; archive: boolean; undo: boolean }) {
  const { provider, group, ids, undo } = input;
  const archive = input.archive && provider === "gmail" && ARCHIVABLE.includes(group);
  return metered(ctx, undo ? "inbox_sort_undo" : "inbox_sort", async () => {
    if (provider === "outlook") return { changed: await categorise(ctx, ids, undo ? [] : [labelName(group)]) };
    const label = await gmailLabelId(ctx, group, !undo);
    if (undo) await modifyGmail(ctx, ids, archive ? ["INBOX"] : [], label ? [label] : []);
    else await modifyGmail(ctx, ids, [label!], archive ? ["INBOX"] : []);
    return { changed: ids.length };
  });
}

type Part = { mimeType?: string; body?: { data?: string }; parts?: Part[] };
function htmlOf(part: Part | undefined): string {
  if (!part) return "";
  const own = part.mimeType === "text/html" && part.body?.data ? Buffer.from(part.body.data, "base64url").toString("utf8") : "";
  return own + (part.parts ?? []).map(htmlOf).join("");
}

/** Finds how to unsubscribe: the email's own headers first, then a link in it. */
export async function unsubscribeFor(ctx: RequestContext, provider: MailProvider, messageId: string, sender: string): Promise<Unsubscribe> {
  let headers: { name?: string; value?: string }[];
  let from: string | null;
  let html: string;
  if (provider === "gmail") {
    const data = await executeTool({ ...ctx, toolkit: "gmail", tool: "GMAIL_FETCH_MESSAGE_BY_MESSAGE_ID", arguments: { user_id: "me", message_id: messageId, format: "full" } });
    headers = ((data.payload as Raw | undefined)?.headers as typeof headers | undefined) ?? [];
    from = address(headers.find((h) => h.name?.toLowerCase() === "from")?.value ?? data.sender).email;
    html = htmlOf(data.payload as Part | undefined);
  } else {
    const data = await executeTool({ ...ctx, toolkit: "outlook", tool: "OUTLOOK_GET_MESSAGE", arguments: { message_id: messageId, select: ["id", "from", "internetMessageHeaders", "body"] } });
    headers = (data.internetMessageHeaders as typeof headers | undefined) ?? [];
    from = (data.from as { emailAddress?: { address?: string } } | undefined)?.emailAddress?.address?.toLowerCase() ?? null;
    html = (data.body as { content?: string } | undefined)?.content ?? "";
  }
  if (from !== sender) throw new HttpError(409, "That email has changed. Refresh and try again.", "sender_mismatch");
  const value = (name: string) => headers.find((h) => h.name?.toLowerCase() === name)?.value;
  const how = parseUnsubscribe(value("list-unsubscribe"), value("list-unsubscribe-post"));
  if (how.method !== "none") return how;
  const link = unsubscribeLink(html);
  return link ? { method: "link", url: link } : how;
}

export type UnsubscribeResult = { status: "done"; archived: number } | { status: "confirm_email"; to: string } | { status: "open_link"; url: string } | { status: "unavailable" };

/**
 * Unsubscribes from one sender. One-click requests happen straight away.
 * If the sender only accepts an email, nothing goes out until the user
 * confirms it; if they only offer a web page, the user opens it.
 */
export async function unsubscribe(ctx: RequestContext, input: { provider: MailProvider; sender: string; messageId: string; archiveIds: string[]; sendEmail: boolean }): Promise<UnsubscribeResult> {
  const { provider, sender, messageId } = input;
  return metered(ctx, "inbox_unsubscribe", async () => {
    const how = await unsubscribeFor(ctx, provider, messageId, sender);
    if (how.method === "none") return { status: "unavailable" };
    if (how.method === "link") return { status: "open_link", url: how.url };
    if (how.method === "email") {
      if (!input.sendEmail) return { status: "confirm_email", to: how.to };
      const mail = { subject: how.subject, body: "Please unsubscribe me from this mailing list.", is_html: false };
      await executeTool(
        provider === "gmail"
          ? { ...ctx, toolkit: "gmail", tool: "GMAIL_SEND_EMAIL", arguments: { user_id: "me", recipient_email: how.to, ...mail } }
          : { ...ctx, toolkit: "outlook", tool: "OUTLOOK_SEND_EMAIL", arguments: { user_id: "me", to: how.to, ...mail } },
      );
    } else if (!(await oneClickUnsubscribe(how.url))) {
      return { status: "open_link", url: how.url };
    }
    const { error } = await ctx.db.from("inbox_unsubscribes").upsert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, provider, sender_email: sender, method: how.method }, { onConflict: "user_id,provider,sender_email" });
    if (error) console.warn("[inbox-closer] unsubscribe not recorded", error.message);
    let archived = 0;
    if (provider === "gmail" && input.archiveIds.length) {
      // The unsubscribe already went through, so a failed archive isn't an error.
      archived = await modifyGmail(ctx, input.archiveIds, [], ["INBOX"]).then(() => input.archiveIds.length, () => 0);
    }
    return { status: "done", archived };
  });
}
