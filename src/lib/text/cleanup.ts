/**
 * On-device dictation cleanup. Runs in the browser, the desktop app and the
 * server with zero AI calls: filler removal, spoken punctuation, self
 * corrections ("scratch that"), personal vocabulary and capitalisation.
 * AI rewriting is used only when the user picks a non-natural writing mode.
 */

export type VocabularyEntry = { term: string; sounds_like?: string[] };

const FILLERS = [
  "um+",
  "uh+",
  "erm+",
  "er",
  "ah+",
  "hmm+",
  "mm+",
  "uh-huh",
  "you know",
  "i mean",
  "sort of",
  "kind of",
  "like",
  "basically",
  "actually",
  "literally",
];
// Only fillers that are safe to drop anywhere. The rest are removed only when
// set off by commas or at the start of a sentence, where they carry no meaning.
const ALWAYS_FILLERS = new Set(["um+", "uh+", "erm+", "er", "ah+", "hmm+", "mm+", "uh-huh"]);

const SPOKEN_PUNCTUATION: [RegExp, string][] = [
  [/\s*\b(?:new paragraph|next paragraph)\b[.,]?\s*/gi, "\n\n"],
  [/\s*\b(?:new line|next line|line break)\b[.,]?\s*/gi, "\n"],
  [/\s*\bbullet point\b[.,:]?\s*/gi, "\n- "],
  [/\s*\b(?:full stop|period)\b(?=\s|$)/gi, "."],
  [/\s*\bcomma\b(?=\s|$)/gi, ","],
  [/\s*\bquestion mark\b/gi, "?"],
  [/\s*\bexclamation (?:mark|point)\b/gi, "!"],
  [/\s*\bsemicolon\b/gi, ";"],
  [/\s*\bcolon\b(?=\s|$)/gi, ":"],
  [/\s*\bellipsis\b/gi, "…"],
  [/\bopen (?:quote|quotes)\s*/gi, "“"],
  [/\s*\b(?:close|end) (?:quote|quotes)\b/gi, "”"],
  [/\bopen (?:paren|parenthesis|bracket)\s*/gi, "("],
  [/\s*\bclose (?:paren|parenthesis|bracket)\b/gi, ")"],
  [/\s+\bdash\b\s+/gi, " — "],
];

const CORRECTION = /\b(?:scratch that|delete that|strike that|cancel that)\b[.,!]?/i;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Spoken self-corrections. "move it to Thursday, scratch that, Friday" →
 * "move it to Friday": the words spoken after the correction replace the same
 * number of words just before it. A correction followed by a long phrase (or
 * nothing) drops the whole preceding clause instead.
 */
export function applyCorrections(text: string) {
  let output = text;
  for (let guard = 0; guard < 20; guard += 1) {
    const match = CORRECTION.exec(output);
    if (!match) break;
    const before = output.slice(0, match.index).replace(/[\s,;:—-]+$/, "");
    const after = output.slice(match.index + match[0].length).replace(/^[\s,;:—-]+/, "");
    const replacement = /^[^,.;:!?\n—–]*/.exec(after)?.[0].trim() ?? "";
    const replacementWords = replacement ? replacement.split(/\s+/).length : 0;
    let kept: string;
    if (replacementWords > 0 && replacementWords <= 4) {
      const words = before.split(/(\s+)/);
      let removed = 0;
      while (words.length && removed < replacementWords) {
        const w = words.pop()!;
        if (w.trim()) removed += 1;
      }
      kept = words.join("").trimEnd();
    } else {
      const boundary = Math.max(before.lastIndexOf(","), before.lastIndexOf(". "), before.lastIndexOf("? "), before.lastIndexOf("! "), before.lastIndexOf("\n"));
      kept = boundary >= 0 ? before.slice(0, boundary + 1) : "";
    }
    output = `${kept} ${after}`;
  }
  return output;
}

export function removeFillers(text: string) {
  let output = text;
  for (const filler of FILLERS) {
    if (ALWAYS_FILLERS.has(filler)) {
      output = output.replace(new RegExp(`(^|[\\s,])${filler}[,.]?(?=\\s|$)`, "gi"), "$1");
    } else {
      // ", you know," → "," and sentence-initial "Basically, " → ""
      output = output.replace(new RegExp(`,\\s*${filler}\\s*,`, "gi"), ",");
      output = output.replace(new RegExp(`(^|[.!?]\\s+)${filler},\\s*`, "gi"), "$1");
    }
  }
  return output;
}

export function applyVocabulary(text: string, vocabulary: VocabularyEntry[] = []) {
  let output = text;
  for (const entry of vocabulary) {
    const variants = [entry.term, ...(entry.sounds_like ?? [])].filter(Boolean);
    for (const variant of variants) {
      const pattern = new RegExp(`\\b${escapeRegExp(variant)}\\b`, "gi");
      output = output.replace(pattern, entry.term);
    }
  }
  return output;
}

export function normaliseSpacing(text: string) {
  return text
    .replace(/[ \t]+/g, " ")
    .replace(/ +([,.;:!?…)”])/g, "$1")
    .replace(/([(“]) +/g, "$1")
    .replace(/([,;:])(?=[^\s\d])/g, "$1 ")
    .replace(/([.!?])(?=[A-Za-z])/g, "$1 ")
    .replace(/,\s*,/g, ",")
    .replace(/([.!?]),/g, "$1")
    .replace(/\.{2,}/g, ".")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function removeRepeats(text: string) {
  return text.replace(/\b(\w+)(\s+\1\b)+/gi, "$1");
}

export function capitalise(text: string) {
  let output = text.replace(/\bi\b/g, "I").replace(/\bi'(m|ve|ll|d)\b/gi, (_, s: string) => `I'${s.toLowerCase()}`);
  output = output.replace(/(^|[.!?]\s+|\n-?\s*)([a-z])/g, (_, lead: string, letter: string) => lead + letter.toUpperCase());
  return output;
}

export function ensureTerminalPunctuation(text: string) {
  if (!text) return text;
  const lastLine = text.split("\n").pop() ?? "";
  if (lastLine.startsWith("- ")) return text;
  return /[.!?…:;)”]$/.test(text) ? text : `${text}.`;
}

export function cleanDictation(
  raw: string,
  options: { removeFillers?: boolean; vocabulary?: VocabularyEntry[]; punctuate?: boolean } = {},
) {
  let text = ` ${raw.replace(/\s+/g, " ").trim()} `;
  if (!text.trim()) return "";
  for (const [pattern, replacement] of SPOKEN_PUNCTUATION) text = text.replace(pattern, replacement);
  text = applyCorrections(text);
  if (options.removeFillers !== false) {
    text = removeFillers(text);
    // Utterance-initial "so" / "okay so" is a verbal run-up, not content.
    text = text.replace(/^\s*(?:(?:ok|okay|alright|right),?\s+)?so,?\s+(?=\w)/i, "");
  }
  text = removeRepeats(text);
  text = applyVocabulary(text, options.vocabulary);
  text = normaliseSpacing(text);
  text = capitalise(text);
  if (options.punctuate !== false && text.split(/\s+/).length > 2) text = ensureTerminalPunctuation(text);
  return text;
}

export function wordCount(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}
