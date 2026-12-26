import { competitors, type Competitor } from "@/lib/compare";

/**
 * "<Product> alternatives" pages. Groups competitors by what people use them
 * for, so each page lists genuinely comparable tools — ResolveX first, then
 * fair one-liners for the others (taken from the comparison data).
 */
const GROUPS: Record<string, string[]> = {
  dictation: ["wispr-flow", "superwhisper", "willow", "apple-dictation", "macwhisper", "dragon"],
  email: ["inbox-zero", "superhuman", "fyxer", "shortwave"],
  notes: ["granola", "otter", "fireflies", "fathom", "tldv", "read-ai", "notta", "jamie", "krisp", "avoma", "fellow", "zoom-ai-companion", "plaud"],
  live: ["cluely", "twinmind", "granola", "otter"],
  clipboard: ["copypasta", "wispr-flow", "superwhisper"],
};

export function groupOf(slug: string) {
  return Object.entries(GROUPS).find(([, list]) => list.includes(slug))?.[0] ?? "notes";
}

export function alternativesFor(slug: string): Competitor[] {
  const group = GROUPS[groupOf(slug)];
  const pool = [...group, ...(groupOf(slug) === "live" ? ["fireflies"] : [])].filter((s) => s !== slug);
  return pool
    .map((s) => competitors.find((c) => c.slug === s))
    .filter((c): c is Competitor => Boolean(c))
    .slice(0, 5);
}

export const NEED: Record<string, string> = {
  dictation: "talk instead of type, in every app",
  email: "keep up with email and stop forgetting replies",
  notes: "get notes from meetings without the busywork",
  live: "get help during calls and remember everything after",
  clipboard: "paste text in the right shape for each app",
};

export const alternativeSlugs = () => competitors.map((c) => c.slug);
