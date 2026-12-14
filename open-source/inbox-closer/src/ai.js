import { config } from "./config.js";

/** Minimal OpenAI-compatible chat client (OpenRouter, OpenAI, Ollama, LM Studio…). */
export async function chatJson({ model, system, user, maxTokens = 1500 }) {
  const response = await fetch(`${config.ai.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(config.ai.apiKey ? { Authorization: `Bearer ${config.ai.apiKey}` } : {}),
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: maxTokens,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
    signal: AbortSignal.timeout(90_000),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.choices?.[0]) throw new Error(`AI request failed: ${data?.error?.message ?? response.status}`);
  const text = String(data.choices[0].message?.content ?? "").replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("The AI returned an unreadable result.");
  return JSON.parse(text.slice(start, end + 1));
}
