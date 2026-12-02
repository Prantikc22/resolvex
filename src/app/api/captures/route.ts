import { after } from "next/server";
import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume } from "@/lib/server/usage";
import { track } from "@/lib/server/analytics";
import { processCapture } from "@/lib/memory/ingest";

export const maxDuration = 300;

const KINDS = ["dictation", "voice_note", "note", "meeting", "recording", "document", "screen", "import"] as const;

export const GET = route(async (request, ctx) => {
  const url = new URL(request.url);
  const kind = url.searchParams.get("kind");
  const q = url.searchParams.get("q")?.trim();
  const before = url.searchParams.get("before");
  const entity = url.searchParams.get("entity");
  const limit = Math.min(Number(url.searchParams.get("limit") ?? 30), 100);

  let query = ctx.db
    .from("captures")
    .select("id,kind,title,summary,status,error,occurred_at,duration_seconds,source_app,include_in_memory,content")
    .eq("workspace_id", ctx.workspaceId)
    .order("occurred_at", { ascending: false })
    .limit(limit);
  if (kind) query = query.in("kind", kind.split(",").filter((k) => (KINDS as readonly string[]).includes(k)));
  else query = query.neq("kind", "dictation");
  if (before) query = query.lt("occurred_at", before);
  if (q) query = query.textSearch("search", q, { type: "websearch", config: "english" });
  if (entity) {
    const { data: links } = await ctx.db.from("capture_entities").select("capture_id").eq("workspace_id", ctx.workspaceId).eq("entity_id", entity);
    query = query.in("id", (links ?? []).map((l) => l.capture_id));
  }
  const { data, error } = await query;
  if (error) throw error;
  return json({
    captures: (data ?? []).map(({ content, ...c }) => ({ ...c, preview: (c.summary ?? content ?? "").slice(0, 220) })),
  });
});

const createSchema = z.object({
  kind: z.enum(KINDS),
  title: z.string().trim().max(200).optional(),
  content: z.string().max(400_000).optional(),
  segments: z
    .array(z.object({ start_ms: z.number().int().nullable().optional(), speaker: z.string().max(40).nullable().optional(), text: z.string().max(20_000) }))
    .max(5000)
    .optional(),
  clientId: z.string().max(80).optional(),
  occurredAt: z.string().datetime().optional(),
  sourceApp: z.string().max(120).optional(),
  includeInMemory: z.boolean().optional(),
  durationSeconds: z.number().int().min(0).max(86_400).optional(),
  /** "live" captures (meetings) start empty and receive audio segments. */
  live: z.boolean().optional(),
  consent: z.boolean().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const DEFAULT_TITLES: Record<string, string> = {
  meeting: "Meeting",
  voice_note: "Voice note",
  note: "New note",
  recording: "Recording",
  document: "Document",
  screen: "Screen context",
  import: "Import",
  dictation: "Dictation",
};

export const POST = route(async (request, ctx) => {
  const body = await parseJson(request, createSchema);
  const content = body.content ?? (body.segments ?? []).map((s) => s.text).join(" ");
  const { data: capture, error } = await ctx.db
    .from("captures")
    .upsert(
      {
        workspace_id: ctx.workspaceId,
        user_id: ctx.userId,
        kind: body.kind,
        title: body.title || DEFAULT_TITLES[body.kind],
        content,
        segments: body.segments ?? [],
        status: body.live ? "uploading" : "ready",
        client_id: body.clientId ?? null,
        occurred_at: body.occurredAt ?? new Date().toISOString(),
        source_app: body.sourceApp ?? null,
        duration_seconds: body.durationSeconds ?? null,
        include_in_memory: body.includeInMemory ?? body.kind !== "dictation",
        metadata: { ...(body.metadata ?? {}), ...(body.kind === "meeting" ? { consent_confirmed: Boolean(body.consent) } : {}) },
      },
      { onConflict: "workspace_id,client_id" },
    )
    .select("id,kind,title,status,occurred_at")
    .single();
  if (error) throw error;

  if (body.kind === "meeting" && body.live) {
    await track(ctx.db, { name: "meeting_started", userId: ctx.userId, workspaceId: ctx.workspaceId });
  }
  if (body.kind === "voice_note") {
    await track(ctx.db, { name: "voice_note_saved", userId: ctx.userId, workspaceId: ctx.workspaceId });
  }

  // Index and extract in the background; the client polls status.
  if (!body.live && content.trim()) {
    const extract = content.trim().length >= 120 && body.kind !== "dictation";
    if (extract) await consume(ctx, "ai_requests", 1, "capture_intelligence");
    await ctx.db.from("captures").update({ status: "processing" }).eq("id", capture.id);
    after(async () => {
      try {
        await processCapture(ctx, capture.id, { extract });
      } catch (err) {
        console.error("[capture] processing failed", (err as Error).message);
      }
    });
    capture.status = "processing";
  }
  return json({ capture }, 201);
});
