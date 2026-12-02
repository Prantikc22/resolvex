import { z } from "zod";
import { HttpError, json } from "@/lib/server/http";
import { route, type RequestContext } from "@/lib/server/context";
import { consume, recordCost, refund } from "@/lib/server/usage";
import { track } from "@/lib/server/analytics";
import { rewriteText, STYLE_INSTRUCTIONS, transcribeDictation, type WritingMode } from "@/lib/ai/voice";
import { applyVocabulary, cleanDictation, wordCount, type VocabularyEntry } from "@/lib/text/cleanup";
import { classify } from "@/lib/text/intent";

export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024;

const fields = z.object({
  mode: z.enum(["natural", "polished", "concise", "professional"]).optional(),
  language: z.string().max(16).optional(),
  app: z.string().max(120).optional(),
  selection: z.string().max(20000).optional(),
  clientId: z.string().max(80).optional(),
  durationMs: z.coerce.number().int().min(0).max(600_000).optional(),
  /** Text already transcribed on-device (no cloud voice used). */
  text: z.string().max(50_000).optional(),
  /** "instruction" = a spoken command (e.g. for Smart Paste): not saved, not styled. */
  purpose: z.enum(["dictation", "instruction"]).optional(),
});

/** Duration of a PCM WAV from its header, in seconds. */
function wavSeconds(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.byteLength < 44 || view.getUint32(0, false) !== 0x52494646) return null;
  const byteRate = view.getUint32(28, true);
  return byteRate ? (bytes.byteLength - 44) / byteRate : null;
}

async function loadVocabulary(ctx: RequestContext): Promise<VocabularyEntry[]> {
  const { data } = await ctx.db.from("vocabulary").select("term,sounds_like").eq("user_id", ctx.userId).limit(300);
  return (data ?? []) as VocabularyEntry[];
}

/**
 * Dictation endpoint. With on-device transcription the client sends text and
 * we only clean it up locally (free). With cloud transcription the audio is
 * transcribed and formatted in a single model call, metered in seconds.
 */
export const POST = route(async (request, ctx) => {
  const started = Date.now();
  const form = await request.formData();
  const input = fields.parse(Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")));
  const mode = (input.mode ?? ctx.preferences.writing_mode ?? "natural") as WritingMode;
  const vocabulary = await loadVocabulary(ctx);
  const audio = form.get("audio");

  let raw = input.text ?? "";
  let seconds = 0;
  let engine: "local" | "cloud" = "local";

  if (audio instanceof File) {
    if (audio.size > MAX_BYTES) throw new HttpError(413, "That recording is too long for one dictation. Keep dictations under two minutes.", "too_large");
    const bytes = new Uint8Array(await audio.arrayBuffer());
    seconds = Math.ceil(wavSeconds(bytes) ?? (input.durationMs ?? 0) / 1000);
    if (seconds < 1) seconds = 1;
    const format = audio.type.includes("wav") || wavSeconds(bytes) ? "wav" : audio.type.includes("mpeg") ? "mp3" : audio.type.includes("ogg") ? "ogg" : "wav";
    await consume(ctx, "voice_seconds", seconds, "dictation");
    engine = "cloud";
    try {
      const result = await transcribeDictation({
        audioBase64: Buffer.from(bytes).toString("base64"),
        format,
        language: input.language ?? ctx.preferences.language,
        vocabulary: vocabulary.map((v) => v.term),
      });
      raw = result.text;
      await recordCost(ctx, { feature: "dictation", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined });
    } catch (error) {
      await refund(ctx, "voice_seconds", seconds);
      await track(ctx.db, { name: "dictation_failed", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { engine } });
      throw error;
    }
  }

  if (!raw.trim()) return json({ text: "", raw: "", empty: true, engine, seconds });
  if (input.purpose === "instruction") return json({ text: raw.trim(), raw, engine, seconds });

  // Spoken command applied to selected text: "make this shorter".
  const intent = classify(raw, ctx.timezone);
  if (input.selection?.trim() && intent.type === "rewrite") {
    await consume(ctx, "ai_requests", 1, "voice_command");
    const result = await rewriteText({ text: input.selection, instruction: raw, appName: input.app });
    await recordCost(ctx, { feature: "voice_command", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined });
    return json({ text: result.text, raw, command: raw, engine, seconds });
  }

  // Clean-up (fillers, spoken punctuation, corrections, vocabulary) is local and free.
  let text = cleanDictation(raw, {
    removeFillers: ctx.preferences.remove_fillers !== false,
    vocabulary,
  });
  // Other styles: one fast text-model call on the already-cleaned text.
  if (mode !== "natural" && text.split(/\s+/).length > 3) {
    await consume(ctx, "ai_requests", 1, "dictation_style");
    try {
      const result = await rewriteText({ text, instruction: STYLE_INSTRUCTIONS[mode], appName: input.app });
      text = applyVocabulary(result.text || text, vocabulary);
      await recordCost(ctx, { feature: "dictation_style", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined });
    } catch {
      // Keep the cleaned text rather than failing the dictation.
      await refund(ctx, "ai_requests", 1);
    }
  }

  let captureId: string | null = null;
  if (ctx.preferences.save_dictation_history !== false) {
    const { data } = await ctx.db
      .from("captures")
      .upsert(
        {
          workspace_id: ctx.workspaceId,
          user_id: ctx.userId,
          kind: "dictation",
          title: text.slice(0, 60),
          content: text,
          source_app: input.app ?? null,
          duration_seconds: seconds || null,
          include_in_memory: false,
          client_id: input.clientId ?? null,
          metadata: { engine, mode, raw: raw.slice(0, 20000) },
        },
        { onConflict: "workspace_id,client_id" },
      )
      .select("id")
      .single();
    captureId = data?.id ?? null;
  }

  await track(ctx.db, {
    name: "dictation_completed",
    userId: ctx.userId,
    workspaceId: ctx.workspaceId,
    properties: { engine, mode, words: wordCount(text), latency_ms: Date.now() - started, seconds },
  });
  return json({ text, raw, captureId, engine, seconds, words: wordCount(text) });
});
