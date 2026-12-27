import type { Segment } from "@/lib/text/chunk";

/** Call housekeeping that never needs a suggested answer. */
const SMALL_TALK =
  /^(?:(?:hi|hey|hello|okay|ok|so|and|sorry|oh|well|um)[\s,]+)*(?:how are you(?: doing)?(?: today)?|how(?:'s| is) it going|can (?:you|everyone|everybody) (?:hear|see) (?:me|us|my screen|this)|(?:are you|is everyone) (?:there|ready)|(?:shall|should) we (?:start|begin|get started)|does that make sense|you know what i mean|is that (?:ok|okay|right)|what do you mean)[^a-z]*$/i;

/** A question someone else just asked in the call — found locally, no AI. */
export function latestQuestion(segments: Segment[], lastQuestion?: string | null) {
  const recent = segments.slice(-8).reverse();
  for (const s of recent) {
    if (s.speaker === "You") continue;
    const sentences = s.text.split(/(?<=[?.!])\s+/).filter((t) => t.trim().endsWith("?"));
    const q = sentences.pop()?.trim().replace(/’/g, "'");
    if (q && q.split(/\s+/).length >= 3 && !SMALL_TALK.test(q)) return q === lastQuestion?.replace(/’/g, "'") ? null : q;
  }
  return null;
}
