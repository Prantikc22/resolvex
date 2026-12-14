import { chatJson } from "./ai.js";
import { config } from "./config.js";
import { closeAnswered, knownThreads, loop, recordScan, saveDraft, upsertLoop } from "./db.js";
import { recentThreads } from "./mail.js";

const TRIAGE = `You triage a professional's email threads to find loops they must close.
For each thread decide ONE of:
- "you_owe": the other person is waiting on the user. They asked the user a question or for something, OR the user promised something ("I'll send…", "will get back to you…") and has not delivered it yet in the thread.
- "owed_to_you": the user asked for something or proposed something, the other person hasn't answered, and an answer is expected.
- "none": FYI mail, thank-yous, closed loops, newsletters, receipts, automated mail, scheduling confirmations, or anything with no clear expectation.
Be strict: only flag real expectations between people. When in doubt, "none".
For flagged threads give:
- quote: the exact words (max 200 chars) from the thread that create the expectation.
- reason: one short line in plain English, written to the user, e.g. "Dana asked for the revised pricing".
- due: a deadline phrase if one is stated, else null.
- confidence: 0-1.
Return JSON: {"items":[{"thread":<number>,"direction":"you_owe|owed_to_you|none","quote":"","reason":"","due":null,"confidence":0.0}]}`;

const DRAFT = `You write email replies for a busy professional, in their own voice.
If the user is the one waiting, write a short, friendly nudge that makes replying easy. Otherwise answer what was asked or deliver what was promised.
Match the tone and length of the user's own earlier messages in the thread; otherwise be warm, direct and brief.
Never invent facts, numbers, prices, dates or attachments: write a [placeholder] in square brackets instead and list it in "missing".
No subject line. Return JSON: {"body":"...","missing":["..."]}`;

const block = (t, i) =>
  `THREAD ${i} — Subject: ${t.subject}\n` +
  t.messages.map((m) => `  [${m.at.slice(0, 16).replace("T", " ")}] ${m.mine ? "USER" : m.fromName ?? m.fromEmail}: ${m.text.replace(/\s+/g, " ").slice(0, 500)}`).join("\n");

let running = false;
const threadCache = new Map();

export async function scan() {
  if (running) return { skipped: true };
  running = true;
  try {
    const threads = await recentThreads();
    for (const t of threads) threadCache.set(t.key, t);
    // You already replied after it was flagged: close it.
    for (const t of threads) {
      const last = t.messages.at(-1);
      if (last.mine) closeAnswered(t.key, last.at);
    }
    const known = knownThreads();
    const fresh = threads.filter((t) => !known.get(t.key) || t.messages.at(-1).at > known.get(t.key)).slice(0, 120);
    let found = 0;
    for (let i = 0; i < fresh.length; i += 15) {
      const batch = fresh.slice(i, i + 15);
      const result = await chatJson({ model: config.ai.model, system: TRIAGE, user: `Today is ${new Date().toISOString().slice(0, 10)}.\n\n${batch.map(block).join("\n\n")}` });
      for (const f of result.items ?? []) {
        const t = batch[f.thread];
        if (!t || f.direction === "none" || (f.confidence ?? 0) < 0.6) continue;
        const last = t.messages.at(-1);
        if (f.direction === "owed_to_you" && Date.now() - new Date(last.at).getTime() < config.scan.waitingAfterHours * 3_600_000) continue;
        const other = [...t.messages].reverse().find((m) => !m.mine);
        const replyTo = [...t.messages].reverse().find((m) => !m.mine) ?? last;
        upsertLoop({
          thread_key: t.key,
          direction: f.direction,
          counterpart_name: other?.fromName ?? null,
          counterpart_email: other?.fromEmail ?? (last.mine ? last.to?.split(",")[0]?.trim() ?? null : null),
          subject: t.subject,
          quote: String(f.quote ?? "").slice(0, 280) || null,
          reason: String(f.reason ?? "").slice(0, 200) || null,
          due: f.due ?? null,
          reply_to_message_id: replyTo.messageId,
          references_header: replyTo.references,
          last_message_at: last.at,
        });
        found++;
      }
    }
    recordScan(fresh.length, found);
    return { threads: fresh.length, found };
  } catch (error) {
    recordScan(0, 0, error.message);
    throw error;
  } finally {
    running = false;
  }
}

export async function draft(id) {
  const item = loop(id);
  if (!item) throw new Error("Not found");
  let thread = threadCache.get(item.thread_key);
  if (!thread) {
    for (const t of await recentThreads()) threadCache.set(t.key, t);
    thread = threadCache.get(item.thread_key);
  }
  const history = thread
    ? thread.messages.map((m) => `[${m.at.slice(0, 16).replace("T", " ")}] ${m.mine ? "USER (me)" : m.fromName ?? m.fromEmail}: ${m.text}`).join("\n\n")
    : `Subject: ${item.subject}\nKey line: ${item.quote}`;
  const result = await chatJson({
    model: config.ai.draftModel,
    system: DRAFT,
    maxTokens: 700,
    user: `The user's name: ${config.you.name || "unknown"}.\nWhat needs closing: ${item.reason ?? item.quote}\n\nTHREAD (oldest first):\n${history}`,
  });
  const body = String(result.body ?? "").trim();
  if (!body) throw new Error("The draft came back empty.");
  saveDraft(id, body);
  return { body, missing: result.missing ?? [] };
}
