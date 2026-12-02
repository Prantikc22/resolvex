import type { Segment } from "@/lib/text/chunk";

/** A question someone else just asked in the call — found locally, no AI. */
export function latestQuestion(segments: Segment[], lastQuestion?: string | null) {
  const recent = segments.slice(-8).reverse();
  for (const s of recent) {
    if (s.speaker === "You") continue;
    const sentences = s.text.split(/(?<=[?.!])\s+/).filter((t) => t.trim().endsWith("?"));
    const q = sentences.pop()?.trim();
    if (q && q.split(/\s+/).length >= 3) return q === lastQuestion ? null : q;
  }
  return null;
}
