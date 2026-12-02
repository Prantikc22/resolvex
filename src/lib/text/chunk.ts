export type Segment = {
  start_ms?: number | null;
  end_ms?: number | null;
  speaker?: string | null;
  text: string;
};

export type Chunk = {
  ordinal: number;
  content: string;
  start_ms: number | null;
  speaker: string | null;
};

/**
 * Splits source material into retrieval chunks of roughly `target` characters,
 * keeping transcript segment boundaries (and their timestamps) intact so
 * answers can cite the exact moment something was said.
 */
export function chunkSegments(segments: Segment[], target = 900): Chunk[] {
  const chunks: Chunk[] = [];
  let buffer: string[] = [];
  let start: number | null = null;
  let speakers = new Set<string>();
  const flush = () => {
    const content = buffer.join(" ").trim();
    if (content) {
      chunks.push({
        ordinal: chunks.length,
        content,
        start_ms: start,
        speaker: speakers.size === 1 ? [...speakers][0] : null,
      });
    }
    buffer = [];
    start = null;
    speakers = new Set();
  };
  for (const segment of segments) {
    const text = segment.text.trim();
    if (!text) continue;
    if (start === null) start = segment.start_ms ?? null;
    if (segment.speaker) speakers.add(segment.speaker);
    buffer.push(segment.speaker ? `${segment.speaker}: ${text}` : text);
    if (buffer.join(" ").length >= target) flush();
  }
  flush();
  return chunks;
}

export function chunkText(text: string, target = 900): Chunk[] {
  const paragraphs = text
    .split(/\n\s*\n|(?<=[.!?])\s+(?=[A-Z])/)
    .map((p) => p.trim())
    .filter(Boolean);
  // Split very long paragraphs hard so no chunk is unbounded.
  const pieces = paragraphs.flatMap((p) =>
    p.length > target * 2 ? (p.match(new RegExp(`[\\s\\S]{1,${target}}(\\s|$)`, "g")) ?? [p]) : [p],
  );
  return chunkSegments(pieces.map((text) => ({ text })), target);
}

export function formatTimestamp(ms: number | null | undefined) {
  if (ms === null || ms === undefined) return "";
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

export function normaliseKey(value: string) {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}
