import { after } from "next/server";
import { z } from "zod";
import { HttpError, json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume, recordCost, refund } from "@/lib/server/usage";
import { transcribeSegment } from "@/lib/ai/voice";
import type { Segment } from "@/lib/text/chunk";

export const maxDuration = 120;

const MAX_BYTES = 4 * 1024 * 1024;

const fields = z.object({
  index: z.coerce.number().int().min(0).max(10_000),
  offsetMs: z.coerce.number().int().min(0),
  /** mic = the user, system = other participants (desktop only), mixed = unknown */
  channel: z.enum(["mic", "system", "mixed"]).optional(),
  language: z.string().max(16).optional(),
  /** JSON-encoded segments when transcribed on-device */
  segments: z.string().max(400_000).optional(),
});

function wavSeconds(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength < 44 || view.getUint32(0, false) !== 0x52494646) return null;
  const byteRate = view.getUint32(28, true);
  return byteRate ? (bytes.byteLength - 44) / byteRate : null;
}

/**
 * Receives one piece of a recording: a few seconds while live help is on, up
 * to 45 otherwise. Pieces are idempotent by
 * index, so a client that lost its connection simply re-sends; nothing is
 * transcribed or billed twice, and nothing already received is lost.
 */
export const POST = route<{ id: string }>(async (request, ctx, { id }) => {
  const form = await request.formData();
  const input = fields.parse(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")));
  const { data: capture } = await ctx.db
    .from("captures")
    .select("id,status,segments,metadata,kind")
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .maybeSingle();
  if (!capture) throw new HttpError(404, "Recording not found.", "not_found");
  const metadata = (capture.metadata ?? {}) as { received?: string[]; engine?: string };
  const pieceKey = `${input.index}:${input.channel ?? "mixed"}`;
  if (metadata.received?.includes(pieceKey)) return json({ ok: true, duplicate: true });

  let newSegments: Segment[] = [];
  let seconds = 0;
  let language: string | undefined;
  const audio = form.get("audio");
  const speakerHint = input.channel === "mic" ? "You" : input.channel === "system" ? "Others" : undefined;

  if (audio instanceof File) {
    if (audio.size > MAX_BYTES) throw new HttpError(413, "Audio piece too large.", "too_large");
    const bytes = new Uint8Array(await audio.arrayBuffer());
    seconds = Math.max(1, Math.round(wavSeconds(bytes) ?? 0));
    const [{ data: vocab }] = await Promise.all([
      ctx.db.from("vocabulary").select("term").eq("user_id", ctx.userId).limit(200),
      consume(ctx, "voice_seconds", seconds, capture.kind),
    ]);
    try {
      const result = await transcribeSegment({
        audioBase64: Buffer.from(bytes).toString("base64"),
        format: "wav",
        language: input.language,
        vocabulary: (vocab ?? []).map((v) => v.term),
        offsetMs: input.offsetMs,
        speakerHint,
      });
      newSegments = result.segments;
      // Voice letters restart with every piece, so one lone voice in a short
      // piece says nothing about who it is: better no name than a wrong one.
      if (!speakerHint && seconds < 20 && new Set(newSegments.map((s) => s.speaker)).size === 1) newSegments = newSegments.map((s) => ({ ...s, speaker: null }));
      language = result.language;
      after(() => recordCost(ctx, { feature: "segment_transcription", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined }));
    } catch (error) {
      await refund(ctx, "voice_seconds", seconds);
      throw error;
    }
    const retainDays = ctx.preferences.retain_audio_days ?? 0;
    if (retainDays > 0) {
      await ctx.db.storage
        .from("captures")
        .upload(`${ctx.workspaceId}/${id}/${String(input.index).padStart(5, "0")}-${input.channel ?? "mixed"}.wav`, bytes, { contentType: "audio/wav", upsert: true });
    }
  } else if (input.segments) {
    const parsed = z
      .array(z.object({ start_ms: z.number().int().nullable().optional(), text: z.string().max(20_000), speaker: z.string().max(40).nullable().optional() }))
      .parse(JSON.parse(input.segments));
    newSegments = parsed.map((s) => ({ ...s, speaker: s.speaker ?? speakerHint ?? null }));
  } else {
    throw new HttpError(400, "Send audio or transcribed segments.", "invalid_input");
  }

  // Re-read right before writing to merge with any piece saved meanwhile.
  const { data: fresh } = await ctx.db.from("captures").select("segments,metadata,content,duration_seconds").eq("id", id).single();
  const freshMeta = (fresh?.metadata ?? {}) as Record<string, unknown> & { received?: string[] };
  const merged = [...((fresh?.segments ?? []) as Segment[]), ...newSegments].sort((a, b) => (a.start_ms ?? 0) - (b.start_ms ?? 0));
  const retainDays = ctx.preferences.retain_audio_days ?? 0;
  const { error } = await ctx.db
    .from("captures")
    .update({
      segments: merged,
      content: merged.map((s) => s.text).join(" "),
      language: language ?? undefined,
      metadata: { ...freshMeta, received: [...(freshMeta.received ?? []), pieceKey], engine: audio instanceof File ? "cloud" : "local" },
      ...(retainDays > 0 ? { audio_expires_at: new Date(Date.now() + retainDays * 86_400_000).toISOString() } : {}),
    })
    .eq("id", id);
  if (error) throw error;
  return json({ ok: true, segments: newSegments, seconds });
});
