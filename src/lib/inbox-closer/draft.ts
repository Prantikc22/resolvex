import "server-only";
import { chatJson, models } from "@/lib/ai/openrouter";
import { evidenceBlock, searchMemory } from "@/lib/memory/search";
import { HttpError } from "@/lib/server/http";
import type { RequestContext } from "@/lib/server/context";
import { consume, recordCost, refund } from "@/lib/server/usage";
import { threadMessages, type MailProvider } from "@/lib/inbox-closer/mail";
import { INBOX_CLOSER, isPaid } from "@/lib/inbox-closer/policy";

const SYSTEM = `You write email replies for a busy professional, in their own voice.
If the user is the one waiting (they asked something and got no answer), write a short, friendly nudge that makes replying easy. Otherwise answer what was asked or deliver what was promised.
Match the tone and length of the user's own earlier messages in the thread (if any); otherwise be warm, direct and brief.
Use facts from the thread and from the user's memory (meetings, notes) when they answer the question. Never invent facts, numbers, prices, dates or attachments.
If the reply needs something you don't have, write a natural placeholder in square brackets, e.g. [attach the deck], and list it in "missing".
No subject line, no signature block beyond a simple first-name sign-off if the user signs that way.
Return JSON: {"body":"...","missing":["..."]}`;

export async function draftReply(ctx: RequestContext, itemId: string) {
  const { data: item } = await ctx.db
    .from("inbox_items")
    .select("*")
    .eq("id", itemId)
    .eq("user_id", ctx.userId)
    .eq("workspace_id", ctx.workspaceId)
    .maybeSingle();
  if (!item) throw new HttpError(404, "That thread is no longer in Inbox Closer.", "not_found");

  if (item.action_id) {
    const { data: existing } = await ctx.db.from("actions").select("*").eq("id", item.action_id).maybeSingle();
    if (existing && ["proposed", "failed"].includes(existing.status)) return existing;
  }
  if (!isPaid(ctx.plan)) {
    const { data: visible } = await ctx.db
      .from("inbox_items")
      .select("id")
      .eq("user_id", ctx.userId)
      .in("status", ["open", "drafted"])
      .order("last_message_at", { ascending: false })
      .limit(INBOX_CLOSER.freeVisibleItems);
    if (!(visible ?? []).some((v) => v.id === itemId))
      throw new HttpError(402, "Upgrade to Pro to draft replies for every thread.", "upgrade_required", { upgrade: true });
  }

  const { data: integration } = await ctx.db
    .from("integrations")
    .select("account_label")
    .eq("workspace_id", ctx.workspaceId)
    .eq("user_id", ctx.userId)
    .eq("toolkit", item.provider)
    .maybeSingle();
  const messages = await threadMessages(ctx, item.provider as MailProvider, item.thread_id, integration?.account_label ?? null);
  if (!messages.length) throw new HttpError(404, "Couldn't open that email thread. It may have been deleted.", "thread_missing");

  await consume(ctx, "ai_requests", 1, "inbox_draft");
  try {
    const { data: booking } = await ctx.db.from("booking_pages").select("handle").eq("user_id", ctx.userId).eq("enabled", true).maybeSingle();
    const evidence = await searchMemory(ctx, `${item.counterpart_name ?? ""} ${item.subject ?? ""} ${item.quote ?? ""}`.trim(), { limit: 4 }).catch(() => []);
    const thread = messages
      .map((m) => `[${m.at.slice(0, 16).replace("T", " ")}] ${m.mine ? "USER (me)" : m.fromName ?? m.fromEmail}: ${m.text.slice(0, 1200)}`)
      .join("\n\n");
    const result = await chatJson<{ body?: string; missing?: string[] }>({
      model: models.smart(),
      maxTokens: 700,
      noReasoning: true,
      messages: [
        { role: "system", content: SYSTEM },
        {
          role: "user",
          content: `The user's name: ${ctx.fullName ?? "unknown"}.${booking?.handle ? `\nIf the reply needs to set up a meeting, offer the user's booking link: https://www.getresolvex.com/book/${booking.handle}` : ""}\nWhat needs closing: ${item.reason ?? item.quote ?? "reply to this thread"}\n\nTHREAD (oldest first):\n${thread}\n\n${evidence.length ? `FROM THE USER'S MEMORY:\n${evidenceBlock(evidence, ctx.timezone)}` : "No related memory."}`,
        },
      ],
    });
    await recordCost(ctx, { feature: "inbox_draft", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined });
    const body = (result.data.body ?? "").trim();
    if (!body) throw new HttpError(502, "The draft came back empty. Try again.", "ai_empty");

    const last = [...messages].reverse().find((m) => !m.mine) ?? messages[messages.length - 1];
    const subject = item.subject ? (/^re:/i.test(item.subject) ? item.subject : `Re: ${item.subject}`) : "Re:";
    const { data: action, error } = await ctx.db
      .from("actions")
      .insert({
        workspace_id: ctx.workspaceId,
        user_id: ctx.userId,
        kind: "reply_email",
        title: `Reply to ${item.counterpart_name ?? item.counterpart_email ?? "thread"}`,
        external: true,
        requires_approval: true,
        status: "proposed",
        payload: {
          provider: item.provider,
          thread_id: item.thread_id,
          message_id: last.id,
          to: item.counterpart_email ?? last.fromEmail,
          to_name: item.counterpart_name,
          subject,
          body,
          missing: result.data.missing ?? [],
          inbox_item_id: item.id,
          sources: evidence.slice(0, 3).map((e) => ({ capture_id: e.captureId, title: e.title, occurred_at: e.occurredAt })),
        },
      })
      .select("*")
      .single();
    if (error) throw error;
    await ctx.db.from("inbox_items").update({ status: "drafted", action_id: action.id, updated_at: new Date().toISOString() }).eq("id", item.id);
    return action;
  } catch (error) {
    await refund(ctx, "ai_requests", 1);
    throw error;
  }
}
