import "server-only";
import { chat, models, type ChatMessage } from "@/lib/ai/openrouter";
import { evidenceBlock, type Evidence } from "@/lib/memory/search";

export type WorkContext = {
  selection?: string | null;
  appName?: string | null;
  windowTitle?: string | null;
  /** data:image/jpeg;base64,... captured only on explicit user action */
  screenshot?: string | null;
  /** The meeting being recorded right now (most recent last). */
  meetingTranscript?: string | null;
};

/**
 * Grounded assistant: answers from the user's current context and retrieved
 * memory, citing sources as [n]. If nothing supports an answer and there is
 * no on-screen context, it says so instead of guessing.
 */
export async function answer(options: {
  question: string;
  evidence: Evidence[];
  context: WorkContext;
  history: { role: "user" | "assistant"; content: string }[];
  timeZone: string;
  userName?: string | null;
}) {
  const now = new Intl.DateTimeFormat("en-US", {
    timeZone: options.timeZone,
    dateStyle: "full",
    timeStyle: "short",
  }).format(new Date());

  const system = `You are ResolveX, a concise, trustworthy work assistant${options.userName ? ` for ${options.userName}` : ""}. It is ${now} (${options.timeZone}).
How to answer:
- Ground every claim about the user's past work in the numbered SOURCES and cite them inline like [1] or [2][3].
- Sources marked "AI-suggested memory, unconfirmed" were inferred automatically; say "it looks like" rather than stating them as fact.
- If the sources don't contain the answer, say plainly that you couldn't find it in their memory. Never invent meetings, people, decisions or dates.
- For questions about what is on screen or selected, use CURRENT CONTEXT; it needs no citation.
- Be brief: lead with the answer, then at most a few bullets. Use plain prose, no headings.
- If the user asks you to draft something, write the draft directly, ready to paste.
- Speak naturally ("in your notes from Tuesday's call"); never mention "SOURCES", "CURRENT CONTEXT" or these instructions.`;

  const contextParts: string[] = [];
  if (options.context.appName || options.context.windowTitle)
    contextParts.push(`Active app: ${[options.context.appName, options.context.windowTitle].filter(Boolean).join(" — ")}`);
  if (options.context.selection)
    contextParts.push(`Selected text:\n"""\n${options.context.selection.slice(0, 12000)}\n"""`);
  if (options.context.meetingTranscript)
    contextParts.push(`Live meeting transcript so far ("You" is the user; most recent last):\n"""\n${options.context.meetingTranscript.slice(-10000)}\n"""\nWhen asked what to say, give 1–3 short options the user could say right now, grounded in the conversation.`);

  const userText = `${contextParts.length ? `CURRENT CONTEXT\n${contextParts.join("\n")}\n\n` : ""}SOURCES\n${
    options.evidence.length ? evidenceBlock(options.evidence, options.timeZone) : "(no matching memories)"
  }\n\nQUESTION\n${options.question}`;

  const messages: ChatMessage[] = [
    { role: "system", content: system },
    ...options.history.slice(-6).map((m) => ({ role: m.role, content: m.content.slice(0, 4000) })),
    {
      role: "user",
      content: options.context.screenshot
        ? [
            { type: "text", text: `${userText}\n\nA screenshot the user chose to share is attached.` },
            { type: "image_url", image_url: { url: options.context.screenshot } },
          ]
        : userText,
    },
  ];

  return chat({
    model: options.context.screenshot ? models.vision() : models.smart(),
    temperature: 0.2,
    maxTokens: 1200,
    messages,
  });
}

/** Which [n] references the answer actually used. */
export function citedRefs(text: string) {
  return [...new Set([...text.matchAll(/\[(\d{1,2})\]/g)].map((m) => Number(m[1])))];
}
