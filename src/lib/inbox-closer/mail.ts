import "server-only";
import { executeTool } from "@/lib/integrations/composio";
import type { RequestContext } from "@/lib/server/context";

/**
 * Reads recent mail through the user's own Gmail / Outlook connection and
 * normalises it into threads. Only what the classifier needs is kept, and
 * nothing here is stored: message text stays in memory for this request.
 */
export type MailProvider = "gmail" | "outlook";

export type MailMessage = {
  id: string;
  threadId: string;
  fromName: string | null;
  fromEmail: string | null;
  to: string | null;
  subject: string;
  text: string;
  at: string;
  mine: boolean;
  link: string | null;
  automated: boolean;
};

export type MailThread = {
  provider: MailProvider;
  threadId: string;
  subject: string;
  messages: MailMessage[];
};

type Ctx = Pick<RequestContext, "workspaceId" | "userId">;

const AUTOMATED = /(no-?reply|do-?not-?reply|notifications?@|mailer-daemon|postmaster|newsletter|digest|updates?@|alerts?@|billing@|receipts?@|support@.*zendesk|calendar-notification|invitations?@)/i;

function parseAddress(raw: string | null | undefined): { name: string | null; email: string | null } {
  if (!raw) return { name: null, email: null };
  const match = raw.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  if (match) return { name: match[1].trim() || null, email: match[2].trim().toLowerCase() };
  return { name: null, email: raw.trim().toLowerCase() };
}

function toIso(value: unknown) {
  if (typeof value === "number") return new Date(value).toISOString();
  if (typeof value === "string") {
    if (/^\d{10,}$/.test(value)) return new Date(Number(value)).toISOString();
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return new Date().toISOString();
}

function clean(text: string) {
  return text
    .replace(/\r/g, "")
    // Drop quoted history: "On … wrote:" and ">"-prefixed lines.
    .split(/\n(?:On .{0,200}wrote:|-{2,} ?Original Message|From: .+\nSent: )/i)[0]
    .split("\n")
    .filter((line) => !line.trim().startsWith(">"))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 1200);
}

async function gmailAddress(ctx: Ctx) {
  try {
    const data = await executeTool({ ...ctx, toolkit: "gmail", tool: "GMAIL_GET_PROFILE", arguments: { user_id: "me" } });
    const email = (data.emailAddress ?? (data.response_data as Record<string, unknown> | undefined)?.emailAddress) as string | undefined;
    return email?.toLowerCase() ?? null;
  } catch {
    return null;
  }
}

function gmailMessage(raw: Record<string, unknown>, me: string | null): MailMessage {
  const from = parseAddress(raw.sender as string);
  const labels = (raw.labelIds as string[] | undefined) ?? [];
  const preview = raw.preview as { body?: string } | undefined;
  const text = clean(String(raw.messageText ?? preview?.body ?? ""));
  return {
    id: String(raw.messageId ?? ""),
    threadId: String(raw.threadId ?? raw.messageId ?? ""),
    fromName: from.name,
    fromEmail: from.email,
    to: (raw.to as string) ?? null,
    subject: String(raw.subject ?? "").slice(0, 200),
    text,
    at: toIso(raw.messageTimestamp),
    mine: labels.includes("SENT") || (!!me && from.email === me),
    link: (raw.display_url as string) ?? null,
    automated: AUTOMATED.test(from.email ?? "") || labels.some((l) => /CATEGORY_(PROMOTIONS|SOCIAL|UPDATES|FORUMS)/.test(l)),
  };
}

async function fetchGmail(ctx: Ctx, days: number, max: number) {
  const me = await gmailAddress(ctx);
  // Bulk and automatic mail is left out here, so a busy inbox still reaches
  // back the full window. The user's own mail always counts.
  const robots = ["noreply", "no-reply", "donotreply", "notifications", "notification", "mailer-daemon"].map((r) => `-from:${r}`).join(" ");
  const query = `newer_than:${days}d -in:chats -category:promotions -category:social -category:forums ${robots} {from:me -unsubscribe}`;
  const messages: MailMessage[] = [];
  let page: string | undefined;
  do {
    const data = await executeTool({
      ...ctx,
      toolkit: "gmail",
      tool: "GMAIL_FETCH_EMAILS",
      // Message text is only guaranteed with verbose on. The raw payload repeats it and can exceed the size limit.
      arguments: { user_id: "me", query, max_results: 50, include_payload: false, verbose: true, ...(page ? { page_token: page } : {}) },
    });
    messages.push(...((data.messages ?? []) as Record<string, unknown>[]).map((m) => gmailMessage(m, me)));
    page = (data.nextPageToken as string | undefined) || undefined;
  } while (page && messages.length < max);
  return { me, messages };
}

function outlookMessage(raw: Record<string, unknown>, me: string | null, mineFolder: boolean): MailMessage {
  const from = (raw.from as { emailAddress?: { name?: string; address?: string } } | undefined)?.emailAddress;
  const to = ((raw.toRecipients as { emailAddress?: { address?: string } }[] | undefined) ?? []).map((r) => r.emailAddress?.address).filter(Boolean).join(", ");
  const email = from?.address?.toLowerCase() ?? null;
  return {
    id: String(raw.id ?? ""),
    threadId: String(raw.conversationId ?? raw.id ?? ""),
    fromName: from?.name ?? null,
    fromEmail: email,
    to: to || null,
    subject: String(raw.subject ?? "").slice(0, 200),
    text: clean(String((raw.uniqueBody as { content?: string } | undefined)?.content ?? raw.bodyPreview ?? "").replace(/<[^>]+>/g, " ")),
    at: toIso(raw.receivedDateTime ?? raw.sentDateTime),
    mine: mineFolder || (!!me && email === me),
    link: (raw.webLink as string) ?? null,
    automated: AUTOMATED.test(email ?? ""),
  };
}

async function fetchOutlook(ctx: Ctx, days: number, max: number) {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const list = async (folder: string) => {
    const data = await executeTool({
      ...ctx,
      toolkit: "outlook",
      tool: "OUTLOOK_LIST_MESSAGES",
      arguments: { folder, top: Math.ceil(max / 2), received_date_time_ge: since, orderby: ["receivedDateTime desc"] },
    });
    return ((data.value ?? data.messages ?? []) as Record<string, unknown>[]);
  };
  const [inbox, sent] = await Promise.all([list("inbox"), list("sentitems").catch(() => [])]);
  const me = (sent[0] as { from?: { emailAddress?: { address?: string } } } | undefined)?.from?.emailAddress?.address?.toLowerCase() ?? null;
  return { me, messages: [...inbox.map((m) => outlookMessage(m, me, false)), ...sent.map((m) => outlookMessage(m, me, true))] };
}

/** Recent threads with at least one human, newest activity first. */
export async function recentThreads(ctx: Ctx, provider: MailProvider, days: number, max: number) {
  const { me, messages } = provider === "gmail" ? await fetchGmail(ctx, days, max) : await fetchOutlook(ctx, days, max);
  const byThread = new Map<string, MailMessage[]>();
  for (const m of messages) {
    if (!m.threadId) continue;
    byThread.set(m.threadId, [...(byThread.get(m.threadId) ?? []), m]);
  }
  const threads: MailThread[] = [];
  for (const [threadId, list] of byThread) {
    const sorted = list.sort((a, b) => a.at.localeCompare(b.at));
    const others = sorted.filter((m) => !m.mine);
    // Skip threads that are only automated mail.
    if (others.length && others.every((m) => m.automated) && !sorted.some((m) => m.mine)) continue;
    threads.push({ provider, threadId, subject: sorted[sorted.length - 1].subject || sorted[0].subject, messages: sorted.slice(-4) });
  }
  threads.sort((a, b) => b.messages[b.messages.length - 1].at.localeCompare(a.messages[a.messages.length - 1].at));
  return { me, threads };
}

/** Full recent history of one thread, for drafting a reply. */
export async function threadMessages(ctx: Ctx, provider: MailProvider, threadId: string, knownAddress: string | null = null): Promise<MailMessage[]> {
  if (provider === "gmail") {
    const me = knownAddress ?? (await gmailAddress(ctx));
    const data = await executeTool({ ...ctx, toolkit: "gmail", tool: "GMAIL_FETCH_MESSAGE_BY_THREAD_ID", arguments: { user_id: "me", thread_id: threadId } });
    const raw = ((data.messages ?? []) as Record<string, unknown>[]);
    return raw.map((m) => gmailMessage(m, me)).sort((a, b) => a.at.localeCompare(b.at)).slice(-6);
  }
  const data = await executeTool({ ...ctx, toolkit: "outlook", tool: "OUTLOOK_LIST_MESSAGES", arguments: { conversation_id: threadId, top: 25 } });
  const raw = ((data.value ?? data.messages ?? []) as Record<string, unknown>[]);
  return raw.map((m) => outlookMessage(m, knownAddress, false)).sort((a, b) => a.at.localeCompare(b.at)).slice(-6);
}
