import "server-only";
import { chat, chatJson, models, type ChatResult } from "@/lib/ai/openrouter";
import type { Segment } from "@/lib/text/chunk";

export type WritingMode = "natural" | "polished" | "concise" | "professional";

function vocabularyHint(vocabulary: string[]) {
  return vocabulary.length
    ? `\nThe speaker often uses these exact spellings: ${vocabulary.slice(0, 80).join(", ")}.`
    : "";
}

/**
 * Dictation transcription: one fast audio call, verbatim. Clean-up runs on
 * device afterwards; styles other than "natural" are applied by a cheap text
 * model, which follows style instructions far more reliably than audio models.
 */
export async function transcribeDictation(options: {
  audioBase64: string;
  format: string;
  language?: string;
  vocabulary: string[];
}): Promise<ChatResult> {
  return chat({
    model: models.audio(),
    temperature: 0,
    maxTokens: 2000,
    timeoutMs: 45_000,
    messages: [
      {
        role: "system",
        content: `Transcribe the audio verbatim with natural punctuation and capitalisation. Keep spoken commands such as "new line", "new paragraph" or "scratch that" as words.${vocabularyHint(options.vocabulary)}${
          options.language && options.language !== "auto" ? `\nThe speaker is speaking ${options.language}.` : ""
        }
Return ONLY the transcript. If there is no speech, return an empty string.`,
      },
      {
        role: "user",
        content: [{ type: "input_audio", input_audio: { data: options.audioBase64, format: options.format } }],
      },
    ],
  });
}

export const STYLE_INSTRUCTIONS: Record<Exclude<WritingMode, "natural">, string> = {
  polished: "Lightly polish this dictated text: fix grammar and false starts, keep the speaker's voice and wording wherever possible.",
  concise: "Make this dictated text concise: same meaning in fewer words. Keep every fact, name, number and date.",
  professional: "Rewrite this dictated text so it is professional, clear and polished for work communication. Keep every fact, name, number and date. Do not add a greeting or sign-off unless one was spoken.",
};

/** Meeting / recording segment: timestamps and tentative speaker turns. */
export async function transcribeSegment(options: {
  audioBase64: string;
  format: string;
  language?: string;
  vocabulary: string[];
  offsetMs: number;
  speakerHint?: string;
}) {
  const result = await chatJson<{ language?: string; segments?: { t?: string; speaker?: string; text?: string }[] }>({
    model: models.audio(),
    temperature: 0,
    maxTokens: 6000,
    timeoutMs: 90_000,
    messages: [
      {
        role: "system",
        content: `Transcribe this audio accurately.${vocabularyHint(options.vocabulary)}
Return JSON: {"language":"<ISO code>","segments":[{"t":"mm:ss","speaker":"A","text":"..."}]}
- One segment per speaker turn or roughly every 20 seconds.
- "t" is the time from the start of THIS clip.
- Use speaker letters A, B, C only where voices clearly differ; use "?" when unsure. Never guess names.
- Return {"segments":[]} if there is no speech.`,
      },
      {
        role: "user",
        content: [{ type: "input_audio", input_audio: { data: options.audioBase64, format: options.format } }],
      },
    ],
  });
  const segments: Segment[] = (result.data.segments ?? [])
    .filter((s) => s.text?.trim())
    .map((s) => {
      const [m, sec] = (s.t ?? "0:0").split(":").map(Number);
      const offset = Number.isFinite(m) && Number.isFinite(sec) ? (m * 60 + sec) * 1000 : 0;
      const speaker = options.speakerHint ?? (s.speaker && s.speaker !== "?" ? `Voice ${s.speaker}` : null);
      return { start_ms: options.offsetMs + offset, speaker, text: s.text!.trim() };
    });
  return { ...result, language: result.data.language, segments };
}

export async function rewriteText(options: {
  text: string;
  instruction: string;
  appName?: string;
  context?: string;
}) {
  return chat({
    model: models.fast(),
    noReasoning: true,
    temperature: 0.3,
    maxTokens: Math.min(4000, Math.ceil(options.text.length / 2) + 600),
    messages: [
      {
        role: "system",
        content: `You transform text exactly as instructed.${
          options.appName ? ` It will be pasted into ${options.appName}.` : ""
        }
Rules: keep every name, number, date and commitment unless told otherwise; never invent facts; return ONLY the transformed text with no preamble, quotes or explanation.`,
      },
      {
        role: "user",
        content: `Instruction: ${options.instruction}${options.context ? `\n\nRelevant context:\n${options.context}` : ""}\n\nText:\n${options.text}`,
      },
    ],
  });
}
