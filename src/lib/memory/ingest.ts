import "server-only";
import crypto from "node:crypto";
import { chatJson, embed, models, toPgVector } from "@/lib/ai/openrouter";
import { chunkSegments, chunkText, normaliseKey, type Segment } from "@/lib/text/chunk";
import { parseWhen } from "@/lib/text/dates";
import type { RequestContext } from "@/lib/server/context";
import { recordCost } from "@/lib/server/usage";
import { emit } from "@/lib/linked/webhooks";

type Ctx = Pick<RequestContext, "db" | "workspaceId" | "userId" | "timezone" | "preferences">;

export type Insights = {
  title?: string;
  summary?: string;
  decisions?: { text: string; quote?: string }[];
  action_items?: { task: string; owner?: string | null; due?: string | null; quote?: string; mine?: boolean }[];
  people?: { name: string; context?: string }[];
  projects?: { name: string }[];
  dates?: { what: string; when: string }[];
  open_questions?: string[];
  follow_up?: { needed: boolean; to?: string | null; why?: string | null };
};

const INTELLIGENCE_KINDS = new Set(["meeting", "voice_note", "recording", "document", "note", "screen", "import"]);
const MAX_SINGLE_PASS = 120_000;

function key(...parts: string[]) {
  return crypto.createHash("sha1").update(parts.map(normaliseKey).join("|")).digest("hex");
}

function transcriptFor(content: string, segments: Segment[]) {
  if (!segments.length) return content;
  return segments
    .map((s) => `${s.speaker ? `${s.speaker}: ` : ""}${s.text}`)
    .join("\n");
}

const EXTRACTION_PROMPT = (kind: string, ownerName: string, today: string) => `You extract work intelligence from a ${kind}. The ResolveX user is ${ownerName}. Today is ${today}.
Return JSON with exactly these keys:
{
 "title": "short specific title, max 8 words",
 "summary": "3-6 sentence factual summary",
 "decisions": [{"text": "decision as stated", "quote": "short supporting quote"}],
 "action_items": [{"task": "imperative task", "owner": "name or null", "due": "due phrase as spoken, e.g. 'Friday' or null", "quote": "short supporting quote", "mine": true if the user (${ownerName}, 'I', 'me') owns it}],
 "people": [{"name": "full name as mentioned", "context": "role or relation, if stated"}],
 "projects": [{"name": "project, product, client or deal name"}],
 "dates": [{"what": "event", "when": "date phrase as spoken"}],
 "open_questions": ["unresolved question"],
 "follow_up": {"needed": true/false, "to": "who or null", "why": "reason or null"}
}
Rules: only include what is explicitly supported by the text; never guess owners, dates or names; empty arrays are fine; quotes must be verbatim fragments under 25 words; do not treat speaker labels like "Voice A" as people.`;

async function extract(ctx: Ctx, kind: string, text: string) {
  const today = new Date().toISOString().slice(0, 10);
  const owner = "the user";
  const run = async (body: string) => {
    const result = await chatJson<Insights>({
      model: models.smart(),
      temperature: 0.1,
      maxTokens: 2500,
      timeoutMs: 120_000,
      messages: [
        { role: "system", content: EXTRACTION_PROMPT(kind, owner, today) },
        { role: "user", content: body },
      ],
    });
    await recordCost(ctx, {
      feature: "capture_intelligence",
      model: result.model,
      inputTokens: result.inputTokens,
      outputTokens: result.outputTokens,
      costUsd: result.costUsd ?? undefined,
    });
    return result.data;
  };

  if (text.length <= MAX_SINGLE_PASS) return run(text);

  // Very long material: extract per section, then merge locally.
  const parts: Insights[] = [];
  for (let i = 0; i < text.length; i += MAX_SINGLE_PASS) {
    parts.push(await run(`[Part ${parts.length + 1}]\n${text.slice(i, i + MAX_SINGLE_PASS)}`));
  }
  return {
    title: parts[0]?.title,
    summary: parts.map((p) => p.summary).filter(Boolean).join(" "),
    decisions: parts.flatMap((p) => p.decisions ?? []),
    action_items: parts.flatMap((p) => p.action_items ?? []),
    people: parts.flatMap((p) => p.people ?? []),
    projects: parts.flatMap((p) => p.projects ?? []),
    dates: parts.flatMap((p) => p.dates ?? []),
    open_questions: parts.flatMap((p) => p.open_questions ?? []),
    follow_up: parts.find((p) => p.follow_up?.needed)?.follow_up ?? { needed: false },
  } satisfies Insights;
}

/** Re-chunks and embeds a capture for retrieval. One batched embedding call. */
export async function indexCapture(ctx: Ctx, capture: { id: string; content: string; segments: Segment[] }) {
  const chunks = capture.segments.length ? chunkSegments(capture.segments) : chunkText(capture.content);
  await ctx.db.from("capture_chunks").delete().eq("capture_id", capture.id).eq("workspace_id", ctx.workspaceId);
  if (!chunks.length) return 0;
  const vectors = await embed(chunks.map((c) => c.content));
  if (vectors) {
    await recordCost(ctx, {
      feature: "embedding",
      model: models.embed(),
      inputTokens: vectors.inputTokens,
      costUsd: vectors.costUsd ?? undefined,
    });
  }
  const rows = chunks.map((chunk, i) => ({
    workspace_id: ctx.workspaceId,
    capture_id: capture.id,
    ordinal: chunk.ordinal,
    content: chunk.content,
    start_ms: chunk.start_ms,
    speaker: chunk.speaker,
    embedding: toPgVector(vectors?.vectors[i]),
  }));
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await ctx.db.from("capture_chunks").insert(rows.slice(i, i + 200));
    if (error) throw error;
  }
  return rows.length;
}

async function upsertEntity(ctx: Ctx, kind: "person" | "project", name: string, notes?: string) {
  const normalized = normaliseKey(name);
  if (!normalized || normalized.length < 2) return null;
  const { data: existing } = await ctx.db
    .from("entities")
    .select("id")
    .eq("workspace_id", ctx.workspaceId)
    .eq("kind", kind)
    .eq("normalized_name", normalized)
    .maybeSingle();
  if (existing) return existing.id as string;
  const { data, error } = await ctx.db
    .from("entities")
    .insert({ workspace_id: ctx.workspaceId, kind, name: name.trim(), normalized_name: normalized, notes: notes ?? null })
    .select("id")
    .single();
  if (error?.code === "23505") {
    const { data: raced } = await ctx.db
      .from("entities")
      .select("id")
      .eq("workspace_id", ctx.workspaceId)
      .eq("kind", kind)
      .eq("normalized_name", normalized)
      .maybeSingle();
    return (raced?.id as string) ?? null;
  }
  if (error) throw error;
  return data.id as string;
}

/**
 * Turns a capture into memory: summary, decisions, commitments, people,
 * projects and suggested tasks — each linked to its source with a quote.
 * Suggestions respect the user's preference; nothing inferred is presented
 * as confirmed unless the user opted into that.
 */
export async function processCapture(ctx: Ctx, captureId: string, options: { extract?: boolean } = {}) {
  const { data: capture, error } = await ctx.db
    .from("captures")
    .select("id,kind,title,content,segments,occurred_at,include_in_memory")
    .eq("id", captureId)
    .eq("workspace_id", ctx.workspaceId)
    .single();
  if (error) throw error;

  const segments = (capture.segments ?? []) as Segment[];
  const text = transcriptFor(capture.content, segments);
  await ctx.db.from("captures").update({ status: "processing", error: null }).eq("id", captureId);

  try {
    await indexCapture(ctx, { id: capture.id, content: capture.content, segments });

    const shouldExtract =
      (options.extract ?? true) &&
      INTELLIGENCE_KINDS.has(capture.kind) &&
      capture.include_in_memory &&
      text.trim().length >= 120;

    let insights: Insights = {};
    if (shouldExtract) {
      insights = await extract(ctx, capture.kind.replace("_", " "), text);
      await saveInsights(ctx, capture, insights);
    }

    await ctx.db
      .from("captures")
      .update({
        status: "ready",
        processed_at: new Date().toISOString(),
        ...(shouldExtract
          ? {
              summary: insights.summary ?? null,
              insights,
              ...(insights.title && /^(untitled|meeting|voice note|recording|new note)/i.test(capture.title)
                ? { title: insights.title }
                : {}),
            }
          : {}),
      })
      .eq("id", captureId);
    if (shouldExtract && insights.summary) {
      const link = `https://www.getresolvex.com/app/memory/${capture.id}`;
      await emit(ctx.db, ctx, "meeting.summarized", { capture_id: capture.id, kind: capture.kind, title: insights.title ?? capture.title, occurred_at: capture.occurred_at, summary: insights.summary, decisions: insights.decisions ?? [], action_items: insights.action_items ?? [], link });
      for (const d of (insights.decisions ?? []).slice(0, 10)) {
        await emit(ctx.db, ctx, "decision.captured", { capture_id: capture.id, meeting: insights.title ?? capture.title, decision: d.text, quote: d.quote ?? null, link });
      }
      for (const a of (insights.action_items ?? []).filter((x) => x.task?.trim() && (x.mine || !x.owner)).slice(0, 10)) {
        await emit(ctx.db, ctx, "task.created", { title: a.task, due: a.due ?? null, owner: a.owner ?? null, source: "meeting", capture_id: capture.id, quote: a.quote ?? null });
      }
    }
    return insights;
  } catch (err) {
    await ctx.db
      .from("captures")
      .update({ status: "failed", error: (err as Error).message.slice(0, 300) })
      .eq("id", captureId);
    throw err;
  }
}

async function saveInsights(
  ctx: Ctx,
  capture: { id: string; occurred_at: string },
  insights: Insights,
) {
  const mode = ctx.preferences.memory_suggestions ?? "ask";
  const entityIds: string[] = [];
  for (const person of insights.people ?? []) {
    if (/^voice [a-z]$/i.test(person.name)) continue;
    const id = await upsertEntity(ctx, "person", person.name, person.context);
    if (id) entityIds.push(id);
  }
  for (const project of insights.projects ?? []) {
    const id = await upsertEntity(ctx, "project", project.name);
    if (id) entityIds.push(id);
  }
  if (entityIds.length) {
    await ctx.db.from("capture_entities").upsert(
      [...new Set(entityIds)].map((entity_id) => ({
        capture_id: capture.id,
        entity_id,
        workspace_id: ctx.workspaceId,
      })),
      { onConflict: "capture_id,entity_id", ignoreDuplicates: true },
    );
  }
  if (mode === "never") return;

  const status = mode === "always" ? "confirmed" : "suggested";
  const reference = new Date(capture.occurred_at);
  const memories = [
    ...(insights.decisions ?? []).map((d) => ({ kind: "decision", content: d.text, quote: d.quote, when: null as Date | null })),
    ...(insights.dates ?? []).map((d) => {
      const when = parseWhen(d.when, { timeZone: ctx.timezone, now: reference });
      return { kind: "date", content: `${d.what} — ${d.when}`, quote: undefined, when: when?.date ?? null };
    }),
    ...(insights.action_items ?? [])
      .filter((a) => a.mine)
      .map((a) => ({ kind: "commitment", content: a.task, quote: a.quote, when: null as Date | null })),
  ].filter((m) => m.content?.trim());

  if (memories.length) {
    const vectors = await embed(memories.map((m) => m.content));
    await ctx.db.from("memories").upsert(
      memories.map((m, i) => ({
        workspace_id: ctx.workspaceId,
        user_id: ctx.userId,
        kind: m.kind,
        content: m.content.trim(),
        status,
        origin: "ai_inferred",
        confidence: 0.7,
        source_capture_id: capture.id,
        source_quote: m.quote ?? null,
        entity_ids: entityIds,
        relevant_at: m.when?.toISOString() ?? null,
        dedupe_key: key(m.kind, m.content),
        embedding: toPgVector(vectors?.vectors[i]),
      })),
      { onConflict: "workspace_id,dedupe_key", ignoreDuplicates: true },
    );
  }

  const tasks = (insights.action_items ?? []).filter((a) => a.task?.trim() && (a.mine || !a.owner));
  if (tasks.length) {
    await ctx.db.from("tasks").upsert(
      tasks.map((a) => {
        const due = a.due ? parseWhen(a.due, { timeZone: ctx.timezone, now: reference }) : null;
        return {
          workspace_id: ctx.workspaceId,
          user_id: ctx.userId,
          title: a.task.trim().slice(0, 500),
          status: mode === "always" ? "open" : "suggested",
          due_at: due?.date.toISOString() ?? null,
          due_has_time: due?.hasTime ?? false,
          timezone: ctx.timezone,
          owner_name: a.owner ?? null,
          is_commitment: Boolean(a.mine),
          source_capture_id: capture.id,
          source_quote: a.quote ?? null,
          origin: "ai_inferred",
          dedupe_key: key("task", a.task),
        };
      }),
      { onConflict: "workspace_id,dedupe_key", ignoreDuplicates: true },
    );
  }
}
