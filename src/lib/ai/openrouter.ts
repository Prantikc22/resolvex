import "server-only";
import { HttpError } from "@/lib/server/http";

/**
 * Thin OpenRouter client. Model choices are environment-configurable so we
 * can move to cheaper/faster models without code changes. Every call returns
 * token usage and provider cost so spend per customer is measurable.
 */
export const models = {
  fast: () => process.env.AI_MODEL_FAST || "deepseek/deepseek-v4.1-flash",
  smart: () => process.env.AI_MODEL_SMART || "anthropic/claude-haiku-5.5",
  vision: () => process.env.AI_MODEL_VISION || "anthropic/claude-haiku-5.5",
  audio: () => process.env.AI_MODEL_AUDIO || "google/gemini-3.5-flash-lite",
  embed: () => process.env.AI_MODEL_EMBED || "openai/text-embedding-3-small",
};

export function aiConfigured() {
  return Boolean(process.env.OPENROUTER_API_KEY);
}

type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } }
  | { type: "input_audio"; input_audio: { data: string; format: string } };

export type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string | ContentPart[];
};

export type ChatResult = {
  text: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number | null;
};

const BASE = "https://openrouter.ai/api/v1";

function headers() {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key)
    throw new HttpError(503, "AI processing is not configured on this server.", "ai_unconfigured");
  return {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    "HTTP-Referer": "https://www.getresolvex.com",
    "X-Title": "ResolveX",
  };
}

async function post(path: string, body: unknown, timeoutMs: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (!response.ok || !data || data.error) {
      const message =
        (data?.error as { message?: string } | undefined)?.message ??
        `status ${response.status}`;
      console.error("[openrouter]", path, message);
      throw new HttpError(502, "The AI provider could not complete this request. Please try again.", "ai_failed");
    }
    return data;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if ((error as Error).name === "AbortError")
      throw new HttpError(504, "The AI provider took too long to respond.", "ai_timeout");
    throw new HttpError(502, "Could not reach the AI provider.", "ai_unreachable");
  } finally {
    clearTimeout(timer);
  }
}

export async function chat(options: {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  json?: boolean;
  timeoutMs?: number;
  /** Skip hidden reasoning on hybrid models: faster, cheaper, never empty. */
  noReasoning?: boolean;
}): Promise<ChatResult> {
  const data = await post(
    "/chat/completions",
    {
      model: options.model,
      messages: options.messages,
      temperature: options.temperature ?? 0.2,
      max_tokens: options.maxTokens ?? 1200,
      ...(options.json ? { response_format: { type: "json_object" } } : {}),
      ...(options.noReasoning ? { reasoning: { enabled: false } } : {}),
      usage: { include: true },
    },
    options.timeoutMs ?? 60_000,
  );
  const choice = (data.choices as { message?: { content?: string } }[] | undefined)?.[0];
  const usage = (data.usage ?? {}) as {
    prompt_tokens?: number;
    completion_tokens?: number;
    cost?: number;
  };
  return {
    text: (choice?.message?.content ?? "").trim(),
    model: (data.model as string) ?? options.model,
    inputTokens: usage.prompt_tokens ?? 0,
    outputTokens: usage.completion_tokens ?? 0,
    costUsd: typeof usage.cost === "number" ? usage.cost : null,
  };
}

/** Parses the first JSON object in a model response, tolerating code fences. */
export function parseModelJson<T>(text: string): T {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1)
    throw new HttpError(502, "The AI returned an unreadable result.", "ai_bad_json");
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    throw new HttpError(502, "The AI returned an unreadable result.", "ai_bad_json");
  }
}

export async function chatJson<T>(options: Parameters<typeof chat>[0]) {
  const result = await chat({ ...options, json: true });
  return { ...result, data: parseModelJson<T>(result.text) };
}

/** Embeds a batch of texts. Returns null when embeddings are unavailable. */
export async function embed(texts: string[]): Promise<{
  vectors: number[][];
  inputTokens: number;
  costUsd: number | null;
} | null> {
  if (!texts.length || !aiConfigured()) return null;
  try {
    const data = await post(
      "/embeddings",
      { model: models.embed(), input: texts.map((t) => t.slice(0, 8000)) },
      30_000,
    );
    const rows = (data.data as { embedding: number[]; index: number }[]) ?? [];
    const vectors = rows.sort((a, b) => a.index - b.index).map((r) => r.embedding);
    if (vectors.length !== texts.length) return null;
    const usage = (data.usage ?? {}) as { prompt_tokens?: number; cost?: number };
    return {
      vectors,
      inputTokens: usage.prompt_tokens ?? 0,
      costUsd: typeof usage.cost === "number" ? usage.cost : null,
    };
  } catch (error) {
    // Retrieval degrades to full-text search; never block a capture on this.
    console.warn("[embed] unavailable", (error as Error).message);
    return null;
  }
}

export function toPgVector(vector: number[] | undefined | null) {
  return vector ? `[${vector.join(",")}]` : null;
}
