/**
 * Smart Paste: reshape what's on the clipboard for the app you're pasting
 * into. Structural transforms run locally (free, instant, private). Only
 * language transforms (reword, summarise, email, translate, custom spoken
 * instructions) go to the cloud.
 */

export type ClipboardKind = "table" | "json" | "code" | "list" | "urls" | "prose" | "short";

export type TransformId =
  | "plain"
  | "unwrap"
  | "bullets"
  | "numbered"
  | "markdown_table"
  | "aligned_table"
  | "csv"
  | "json_pretty"
  | "single_line"
  | "sentence_case"
  | "title_case"
  | "lowercase"
  | "uppercase"
  | "dedupe_lines"
  | "sort_lines"
  | "extract_urls"
  | "extract_emails"
  | "quote"
  // cloud
  | "reword"
  | "shorter"
  | "professional"
  | "friendly"
  | "summarize"
  | "email"
  | "fix_grammar"
  | "translate"
  | "custom";

export type Transform = {
  id: TransformId;
  label: string;
  local: boolean;
  hint: string;
};

export const transforms: Record<TransformId, Transform> = {
  plain: { id: "plain", label: "Plain text", local: true, hint: "Strip formatting and stray whitespace" },
  unwrap: { id: "unwrap", label: "Unwrap lines", local: true, hint: "Join hard-wrapped lines into paragraphs" },
  bullets: { id: "bullets", label: "Bulleted list", local: true, hint: "One point per line" },
  numbered: { id: "numbered", label: "Numbered list", local: true, hint: "1. 2. 3." },
  markdown_table: { id: "markdown_table", label: "Markdown table", local: true, hint: "For Notion, GitHub, ChatGPT" },
  aligned_table: { id: "aligned_table", label: "Aligned table", local: true, hint: "Monospace table for Slack" },
  csv: { id: "csv", label: "CSV", local: true, hint: "Comma-separated values" },
  json_pretty: { id: "json_pretty", label: "Pretty JSON", local: true, hint: "Indent and validate" },
  single_line: { id: "single_line", label: "Single line", local: true, hint: "For terminals and search boxes" },
  sentence_case: { id: "sentence_case", label: "Sentence case", local: true, hint: "Capitalise sentences" },
  title_case: { id: "title_case", label: "Title Case", local: true, hint: "Capitalise Each Word" },
  lowercase: { id: "lowercase", label: "lowercase", local: true, hint: "all lower case" },
  uppercase: { id: "uppercase", label: "UPPERCASE", local: true, hint: "ALL UPPER CASE" },
  dedupe_lines: { id: "dedupe_lines", label: "Remove duplicates", local: true, hint: "Keep unique lines" },
  sort_lines: { id: "sort_lines", label: "Sort lines", local: true, hint: "A to Z" },
  extract_urls: { id: "extract_urls", label: "Just the links", local: true, hint: "Pull out every URL" },
  extract_emails: { id: "extract_emails", label: "Just the emails", local: true, hint: "Pull out every address" },
  quote: { id: "quote", label: "Quote", local: true, hint: "Prefix with >" },
  reword: { id: "reword", label: "Reword", local: false, hint: "Same meaning, clearer" },
  shorter: { id: "shorter", label: "Shorter", local: false, hint: "Cut it down" },
  professional: { id: "professional", label: "Professional", local: false, hint: "Polished and direct" },
  friendly: { id: "friendly", label: "Friendlier", local: false, hint: "Warmer tone" },
  summarize: { id: "summarize", label: "Summarise", local: false, hint: "The gist in a few lines" },
  email: { id: "email", label: "Email", local: false, hint: "Greeting, body, sign-off" },
  fix_grammar: { id: "fix_grammar", label: "Fix grammar", local: false, hint: "Spelling and grammar only" },
  translate: { id: "translate", label: "Translate", local: false, hint: "Into another language" },
  custom: { id: "custom", label: "Say what to change", local: false, hint: "Speak or type an instruction" },
};

export function parseDelimited(text: string): string[][] | null {
  const lines = text.replace(/\r/g, "").split("\n").filter((l) => l.trim());
  if (lines.length < 2) return null;
  // Markdown table input
  if (lines.every((l) => l.trim().startsWith("|"))) {
    const rows = lines
      .filter((l) => !/^\s*\|?\s*:?-{2,}/.test(l))
      .map((l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
    return rows.length >= 2 ? rows : null;
  }
  for (const delimiter of ["\t", ",", ";"]) {
    const rows = lines.map((l) => splitDelimited(l, delimiter));
    const width = rows[0].length;
    if (width >= 2 && rows.every((r) => r.length === width)) return rows;
  }
  return null;
}

function splitDelimited(line: string, delimiter: string) {
  if (delimiter === "\t") return line.split("\t").map((c) => c.trim());
  const cells: string[] = [];
  let current = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else quoted = !quoted;
    } else if (ch === delimiter && !quoted) {
      cells.push(current.trim());
      current = "";
    } else current += ch;
  }
  cells.push(current.trim());
  return cells;
}

export function detectKind(text: string): ClipboardKind {
  const trimmed = text.trim();
  if (/^[[{]/.test(trimmed)) {
    try {
      JSON.parse(trimmed);
      return "json";
    } catch {
      /* not json */
    }
  }
  if (trimmed.length < 40 && !trimmed.includes("\n")) return "short";
  if (parseDelimited(trimmed)) return "table";
  const lines = trimmed.split("\n").filter(Boolean);
  if (lines.length > 1 && lines.every((l) => /^https?:\/\//.test(l.trim()))) return "urls";
  if (/[{};]\s*$/m.test(trimmed) && /(function|const|let|def |class |import |=>|<\/)/.test(trimmed)) return "code";
  if (lines.length > 2 && lines.every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l))) return "list";
  return "prose";
}

export type AppContext = "email" | "chat" | "docs" | "code" | "ai" | "spreadsheet" | "other";

export function appContext(appName = ""): AppContext {
  const name = appName.toLowerCase();
  if (/(mail|gmail|outlook|superhuman|spark|hey)/.test(name)) return "email";
  if (/(slack|discord|teams|messages|whatsapp|telegram|signal)/.test(name)) return "chat";
  if (/(notion|docs|word|pages|obsidian|bear|craft|confluence|coda)/.test(name)) return "docs";
  if (/(code|cursor|terminal|iterm|warp|xcode|intellij|webstorm|zed|ghostty)/.test(name)) return "code";
  if (/(chatgpt|claude|gemini|perplexity)/.test(name)) return "ai";
  if (/(excel|sheets|numbers|airtable)/.test(name)) return "spreadsheet";
  return "other";
}

/** Suggestions ranked by what's copied and where it's going. */
export function suggestTransforms(text: string, appName?: string): TransformId[] {
  const kind = detectKind(text);
  const target = appContext(appName);
  const out: TransformId[] = [];
  const add = (...ids: TransformId[]) => ids.forEach((id) => !out.includes(id) && out.push(id));

  if (kind === "table") {
    if (target === "chat") add("aligned_table");
    if (target === "spreadsheet") add("csv");
    add("markdown_table", "aligned_table", "csv");
  }
  if (kind === "json") add("json_pretty", "single_line");
  if (kind === "urls") add("bullets", "dedupe_lines");
  if (kind === "list") add("numbered", "bullets", "sort_lines", "dedupe_lines");
  if (kind === "code") add("single_line", "plain");
  if (kind === "prose") {
    if (target === "email") add("email", "professional");
    if (target === "chat") add("shorter", "friendly");
    if (target === "docs") add("bullets", "summarize");
    if (target === "code") add("single_line");
    add("reword", "shorter", "unwrap", "bullets", "summarize", "fix_grammar");
  }
  if (kind === "short") add("sentence_case", "title_case", "uppercase", "lowercase");
  add("plain", "custom");
  return out.slice(0, 8);
}

function tableToMarkdown(rows: string[][]) {
  const width = Math.max(...rows.map((r) => r.length));
  const pad = (r: string[]) => [...r, ...Array(width - r.length).fill("")];
  const [head, ...body] = rows.map(pad);
  return [
    `| ${head.join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...body.map((r) => `| ${r.join(" | ")} |`),
  ].join("\n");
}

function tableAligned(rows: string[][]) {
  const width = Math.max(...rows.map((r) => r.length));
  const widths = Array.from({ length: width }, (_, i) => Math.max(...rows.map((r) => (r[i] ?? "").length)));
  const line = (r: string[]) => widths.map((w, i) => (r[i] ?? "").padEnd(w)).join("  ").trimEnd();
  const [head, ...body] = rows;
  return ["```", line(head), widths.map((w) => "-".repeat(w)).join("  "), ...body.map(line), "```"].join("\n");
}

function tableCsv(rows: string[][]) {
  return rows
    .map((r) => r.map((c) => (/[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(","))
    .join("\n");
}

function sentences(text: string) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function listItems(text: string) {
  const lines = text.split("\n").map((l) => l.replace(/^\s*([-*•]|\d+[.)])\s+/, "").trim()).filter(Boolean);
  return lines.length > 1 ? lines : sentences(text).map((s) => s.replace(/[.]$/, ""));
}

const SMALL_WORDS = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "of", "on", "or", "the", "to", "vs", "via", "with"]);

/** Applies a local transform. Returns null for cloud-only transforms. */
export function applyLocalTransform(id: TransformId, input: string): string | null {
  const text = input.replace(/\r\n/g, "\n");
  switch (id) {
    case "plain":
      return text
        .replace(/ /g, " ")
        .replace(/[​-‍﻿]/g, "")
        .replace(/[“”]/g, '"')
        .replace(/[‘’]/g, "'")
        .replace(/[ \t]+$/gm, "")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
    case "unwrap":
      return text
        .split(/\n\s*\n/)
        .map((p) => p.replace(/-\n(?=\w)/g, "").replace(/\s*\n\s*/g, " ").trim())
        .filter(Boolean)
        .join("\n\n");
    case "bullets":
      return listItems(text).map((s) => `- ${s}`).join("\n");
    case "numbered":
      return listItems(text).map((s, i) => `${i + 1}. ${s}`).join("\n");
    case "markdown_table": {
      const rows = parseDelimited(text);
      return rows ? tableToMarkdown(rows) : null;
    }
    case "aligned_table": {
      const rows = parseDelimited(text);
      return rows ? tableAligned(rows) : null;
    }
    case "csv": {
      const rows = parseDelimited(text);
      return rows ? tableCsv(rows) : null;
    }
    case "json_pretty":
      try {
        return JSON.stringify(JSON.parse(text.trim()), null, 2);
      } catch {
        return null;
      }
    case "single_line":
      return text.replace(/\s*\n\s*/g, " ").replace(/\s{2,}/g, " ").trim();
    case "sentence_case":
      return text.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
    case "title_case":
      return text
        .toLowerCase()
        .split(/(\s+)/)
        .map((w, i) => (i > 0 && SMALL_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
        .join("");
    case "lowercase":
      return text.toLowerCase();
    case "uppercase":
      return text.toUpperCase();
    case "dedupe_lines": {
      const seen = new Set<string>();
      return text
        .split("\n")
        .filter((l) => {
          const key = l.trim().toLowerCase();
          if (!key || seen.has(key)) return false;
          seen.add(key);
          return true;
        })
        .join("\n");
    }
    case "sort_lines":
      return text
        .split("\n")
        .filter((l) => l.trim())
        .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }))
        .join("\n");
    case "extract_urls":
      return [...new Set(text.match(/https?:\/\/[^\s<>"')\]]+/g) ?? [])].join("\n");
    case "extract_emails":
      return [...new Set(text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? [])].join("\n");
    case "quote":
      return text.split("\n").map((l) => `> ${l}`).join("\n");
    default:
      return null;
  }
}

export const cloudInstructions: Partial<Record<TransformId, string>> = {
  reword: "Reword this so it reads clearly and naturally. Keep the meaning, every name, date and number.",
  shorter: "Make this noticeably shorter while keeping every fact, name, date and number.",
  professional: "Rewrite this in a polished, professional tone. Direct, no fluff. Keep all facts.",
  friendly: "Rewrite this in a warmer, friendly tone. Keep all facts.",
  summarize: "Summarise this in 2-5 short bullet points.",
  email: "Turn these notes into a ready-to-send email: greeting, short structured body, sign-off. Keep every date, name and detail. Do not invent facts. No subject line.",
  fix_grammar: "Fix spelling, grammar and punctuation only. Change nothing else.",
};
