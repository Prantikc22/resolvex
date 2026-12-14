import "server-only";
import { chatJson, models } from "@/lib/ai/openrouter";
import { searchMemory } from "@/lib/memory/search";
import { HttpError } from "@/lib/server/http";
import type { RequestContext } from "@/lib/server/context";
import { consume, recordCost, refund } from "@/lib/server/usage";
import { parseWhen } from "@/lib/text/dates";
import { recentThreads, type MailProvider, type MailThread } from "@/lib/inbox-closer/mail";
import { INBOX_CLOSER, isPaid } from "@/lib/inbox-closer/policy";
import { emit } from "@/lib/linked/webhooks";

type Finding = {
  thread: number;
  direction: "you_owe" | "owed_to_you" | "none";
  quote?: string;
  reason?: string;
  due?: string | null;
  confidence?: number;
};

const SYSTEM = `You triage a professional's email threads to find loops they must close.
For each thread decide ONE of:
- "you_owe": the other person is waiting on the user. They asked the user a question or for something, OR the user promised something ("I'll send…", "will get back to you…") and has not delivered it yet in the thread.
- "owed_to_you": the user asked for something or proposed something, the other person hasn't answered, and an answer is expected.
- "none": FYI mail, thank-yous, closed loops, newsletters, receipts, automated mail, scheduling confirmations, or anything with no clear expectation.
Be strict: only flag real expectations between people. When in doubt, "none".
For flagged threads give:
- quote: the exact words (max 200 chars) from the thread that create the expectation.
- reason: one short line in plain English, written to the user, e.g. "Dana asked for the revised pricing" or "You promised the deck by Friday".
- due: a deadline phrase if one is stated ("Friday", "end of day", "Dec 18"), else null.
- confidence: 0-1.
Return JSON: {"items":[{"thread":<number>,"direction":"you_owe|owed_to_you|none","quote":"","reason":"","due":null,"confidence":0.0}]}`;

function threadBlock(t: MailThread, index: number) {
  const lines = t.messages.map((m) => {
    const who = m.mine ? "USER" : `${m.fromName ?? m.fromEmail ?? "Someone"}`;
    return `  [${m.at.slice(0, 16).replace("T", " ")}] ${who}: ${m.text.replace(/\s+/g, " ").slice(0, 500)}`;
  });
  return `THREAD ${index} — Subject: ${t.subject}\n${lines.join("\n")}`;
}

async function connectedMail(ctx: RequestContext): Promise<MailProvider[]> {
  const { data } = await ctx.db
    .from("integrations")
    .select("toolkit")
    .eq("workspace_id", ctx.workspaceId)
    .eq("user_id", ctx.userId)
    .eq("status", "active")
    .in("toolkit", ["gmail", "outlook"]);
  return (data ?? []).map((r) => r.toolkit as MailProvider);
}

/** Checks the scan allowance; returns how far back this scan should look. */
async function allowance(ctx: RequestContext, trigger: "manual" | "scheduled") {
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const { data: recent } = await ctx.db
    .from("inbox_scans")
    .select("created_at,trigger,threads")
    .eq("user_id", ctx.userId)
    .gte("created_at", new Date(Date.now() - INBOX_CLOSER.freeScanEveryDays * 86_400_000).toISOString())
    .is("error", null)
    .order("created_at", { ascending: false });
  const scans = recent ?? [];
  const { count: everScanned } = await ctx.db.from("inbox_scans").select("id", { count: "exact", head: true }).eq("user_id", ctx.userId).is("error", null);

  if (!isPaid(ctx.plan)) {
    if (scans.length) {
      const next = new Date(new Date(scans[0].created_at).getTime() + INBOX_CLOSER.freeScanEveryDays * 86_400_000);
      throw new HttpError(429, `The free plan scans once a week. Your next scan is ${next.toDateString()}. Pro scans every day.`, "scan_limit", { next: next.toISOString(), upgrade: true });
    }
    return { days: INBOX_CLOSER.freeScanDays, threadBudget: INBOX_CLOSER.threadsPerScan };
  }
  const today = scans.filter((s) => s.created_at >= dayAgo);
  if (trigger === "manual" && today.filter((s) => s.trigger === "manual").length >= INBOX_CLOSER.manualScansPerDay)
    throw new HttpError(429, "You've scanned 3 times today. Inbox Closer also scans automatically every morning.", "scan_limit");
  const used = today.reduce((sum, s) => sum + (s.threads ?? 0), 0);
  const threadBudget = Math.min(INBOX_CLOSER.threadsPerScan, (ctx.plan === "lifetime" ? INBOX_CLOSER.lifetimeThreadsPerDay : INBOX_CLOSER.threadsPerDay) - used);
  if (threadBudget <= 0) throw new HttpError(429, "Today's scan limit is reached. It resets tomorrow.", "scan_limit");
  return { days: everScanned ? (trigger === "scheduled" ? INBOX_CLOSER.dailyScanDays : INBOX_CLOSER.dailyScanDays + 1) : INBOX_CLOSER.firstScanDays, threadBudget };
}

export type ScanResult = { threads: number; found: number; youOwe: number; owedToYou: number; closed: number; providers: MailProvider[] };

export async function scanInbox(ctx: RequestContext, trigger: "manual" | "scheduled" = "manual"): Promise<ScanResult> {
  const providers = await connectedMail(ctx);
  if (!providers.length) throw new HttpError(409, "Connect Gmail or Outlook first.", "not_connected");
  const { days, threadBudget } = await allowance(ctx, trigger);

  const collected: MailThread[] = [];
  for (const provider of providers) {
    try {
      const { me, threads } = await recentThreads(ctx, provider, days, 100);
      if (me) {
        await ctx.db
          .from("integrations")
          .update({ account_label: me })
          .eq("workspace_id", ctx.workspaceId)
          .eq("user_id", ctx.userId)
          .eq("toolkit", provider);
      }
      collected.push(...threads);
    } catch (error) {
      console.warn("[inbox-closer] fetch failed", provider, (error as Error).message);
    }
  }
  const threads = collected.slice(0, threadBudget);

  // Close loops the user already closed: they replied after we flagged it.
  let closed = 0;
  const lastMine = new Map<string, string>();
  for (const t of collected) {
    const mine = [...t.messages].reverse().find((m) => m.mine);
    const last = t.messages[t.messages.length - 1];
    if (mine && last.mine) lastMine.set(`${t.provider}:${t.threadId}`, mine.at);
  }
  if (lastMine.size) {
    const { data: open } = await ctx.db
      .from("inbox_items")
      .select("id,provider,thread_id,last_message_at")
      .eq("user_id", ctx.userId)
      .eq("direction", "you_owe")
      .in("status", ["open", "drafted"])
      .in("thread_id", [...lastMine.keys()].map((k) => k.split(":").slice(1).join(":")));
    const done = (open ?? []).filter((i) => {
      const at = lastMine.get(`${i.provider}:${i.thread_id}`);
      return at && (!i.last_message_at || at > i.last_message_at);
    });
    if (done.length) {
      await ctx.db.from("inbox_items").update({ status: "done", updated_at: new Date().toISOString() }).in("id", done.map((i) => i.id));
      closed = done.length;
    }
  }

  // Skip threads we've already decided on, unless something new arrived.
  const { data: known } = await ctx.db
    .from("inbox_items")
    .select("provider,thread_id,last_message_at")
    .eq("user_id", ctx.userId)
    .in("thread_id", threads.map((t) => t.threadId));
  const knownAt = new Map((known ?? []).map((k) => [`${k.provider}:${k.thread_id}`, k.last_message_at as string | null]));
  const fresh = threads.filter((t) => {
    const prev = knownAt.get(`${t.provider}:${t.threadId}`);
    return !prev || t.messages[t.messages.length - 1].at > prev;
  });

  const batches: MailThread[][] = [];
  for (let i = 0; i < fresh.length; i += INBOX_CLOSER.batchSize) batches.push(fresh.slice(i, i + INBOX_CLOSER.batchSize));
  if (batches.length) await consume(ctx, "ai_requests", batches.length, "inbox_scan");

  const rows: Record<string, unknown>[] = [];
  let failedBatches = 0;
  for (const batch of batches) {
    try {
      const result = await chatJson<{ items?: Finding[] }>({
        model: models.fast(),
        noReasoning: true,
        maxTokens: 1500,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `Today is ${new Date().toISOString().slice(0, 10)}.\n\n${batch.map(threadBlock).join("\n\n")}` },
        ],
      });
      await recordCost(ctx, { feature: "inbox_scan", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined });
      for (const f of result.data.items ?? []) {
        const t = batch[f.thread];
        if (!t || f.direction === "none" || (f.confidence ?? 0) < 0.6) continue;
        const last = t.messages[t.messages.length - 1];
        if (f.direction === "owed_to_you" && Date.now() - new Date(last.at).getTime() < INBOX_CLOSER.waitingAfterHours * 3_600_000) continue;
        const other = [...t.messages].reverse().find((m) => !m.mine);
        const due = f.due ? parseWhen(f.due, { timeZone: ctx.timezone })?.date.toISOString() ?? null : null;
        rows.push({
          workspace_id: ctx.workspaceId,
          user_id: ctx.userId,
          provider: t.provider,
          thread_id: t.threadId,
          message_id: last.id,
          direction: f.direction,
          counterpart_name: other?.fromName ?? null,
          counterpart_email: other?.fromEmail ?? (last.mine ? last.to?.split(",")[0]?.trim() ?? null : null),
          subject: t.subject.slice(0, 200),
          quote: (f.quote ?? "").slice(0, 280) || null,
          reason: (f.reason ?? "").slice(0, 200) || null,
          due_at: due,
          status: "open",
          web_link: last.link,
          last_message_at: last.at,
          updated_at: new Date().toISOString(),
        });
      }
    } catch (error) {
      failedBatches++;
      console.warn("[inbox-closer] classify failed", (error as Error).message);
    }
  }
  if (failedBatches) await refund(ctx, "ai_requests", failedBatches);

  // Link to what was said in meetings (cheap full-text search, no AI call).
  for (const row of rows.filter((r) => r.direction === "you_owe").slice(0, 10)) {
    const name = (row.counterpart_name as string | null) ?? "";
    const query = `${name} ${row.subject ?? ""}`.trim();
    if (!query) continue;
    try {
      const evidence = await searchMemory(ctx, query, { limit: 3, useEmbedding: false });
      const meeting = evidence.find((e) => ["meeting", "recording"].includes(e.kind) && Date.now() - new Date(e.occurredAt).getTime() < 30 * 86_400_000 && (!name || e.excerpt.toLowerCase().includes(name.split(" ")[0].toLowerCase())));
      if (meeting) {
        row.related_capture_id = meeting.captureId;
        row.related_note = `Also came up in “${meeting.title}” on ${new Date(meeting.occurredAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
      }
    } catch {
      /* memory link is a bonus */
    }
  }

  if (rows.length) {
    const { error } = await ctx.db.from("inbox_items").upsert(rows, { onConflict: "user_id,provider,thread_id,direction" });
    if (error) throw error;
    for (const r of rows.slice(0, 20)) {
      await emit(ctx.db, ctx, "inbox.loop_found", { direction: r.direction, person: r.counterpart_name, email: r.counterpart_email, subject: r.subject, quote: r.quote, reason: r.reason, due_at: r.due_at, link: r.web_link, last_message_at: r.last_message_at });
    }
  }
  await ctx.db.from("inbox_scans").insert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, trigger, threads: fresh.length, found: rows.length });
  return {
    threads: fresh.length,
    found: rows.length,
    youOwe: rows.filter((r) => r.direction === "you_owe").length,
    owedToYou: rows.filter((r) => r.direction === "owed_to_you").length,
    closed,
    providers,
  };
}
