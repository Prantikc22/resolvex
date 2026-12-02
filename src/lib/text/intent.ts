import { parseWhen, stripWhen, type ParsedWhen } from "@/lib/text/dates";

/**
 * Local intent routing. Simple, unambiguous commands are handled without any
 * AI call; everything else is classified so we pick the cheapest path:
 * retrieval-only answer, grounded answer, or the action planner.
 */
export type Intent =
  | { type: "reminder"; title: string; when: ParsedWhen | null }
  | { type: "task"; title: string; when: ParsedWhen | null }
  | { type: "rewrite"; instruction: string }
  | { type: "plan"; instruction: string }
  | { type: "question"; query: string };

const REMINDER = /^(?:please\s+)?(?:set (?:a|me a) reminder|remind me)\s+(?:to\s+|that\s+|about\s+)?(.+)$/i;
const TASK = /^(?:please\s+)?(?:add|create|make)\s+(?:a\s+)?(?:new\s+)?(?:task|to-?do)\s*(?:to|:|for)?\s+(.+)$/i;
const REWRITE = /^(?:make (?:this|it) (?:shorter|longer|more \w+|sound \w+)|rewrite (?:this|it).*|(?:fix|correct) (?:the )?(?:grammar|spelling).*|translate (?:this|it) (?:to|into) .+|turn (?:this|it) into .+|summari[sz]e (?:this|it|the selection).*|shorten (?:this|it).*)$/i;
const ACTION_VERBS = /\b(draft|write|send|email|reply|schedule|book|invite|remind|follow[- ]?up|prepare|create|add|set up|summari[sz]e (?:today|yesterday|the|my|this week)|agenda)\b/i;
const ACTION_START = /^(?:please\s+)?(?:also\s+)?(draft|write|send|email|reply|schedule|book|invite|remind|follow[- ]?up|prepare|create|add|set|summari[sz]e|make|put|update|cancel|call|post|share)\b/i;

/** Number of separate instructions ("summarise X, draft Y and remind me Z" → 3). */
export function instructionCount(text: string) {
  return text
    .split(/\s*(?:[,;]|\band then\b|\bthen\b|\band\b)\s*/i)
    .filter((clause) => ACTION_START.test(clause.trim())).length;
}

export function classify(input: string, timeZone = "UTC", now = new Date()): Intent {
  const text = input.trim().replace(/\s+/g, " ");

  if (REWRITE.test(text)) return { type: "rewrite", instruction: text };

  // Compound requests ("summarise..., draft... and remind me...") need planning.
  const actionHits = text.match(new RegExp(ACTION_VERBS.source, "gi"))?.length ?? 0;
  const compound = instructionCount(text) > 1;

  if (!compound) {
    const reminder = REMINDER.exec(text);
    if (reminder) {
      const when = parseWhen(reminder[1], { timeZone, now });
      const title = stripWhen(reminder[1], when).replace(/[.!]$/, "");
      if (title) return { type: "reminder", title: upperFirst(title), when };
    }
    const task = TASK.exec(text);
    if (task) {
      const when = parseWhen(task[1], { timeZone, now });
      const title = stripWhen(task[1], when).replace(/[.!]$/, "");
      if (title) return { type: "task", title: upperFirst(title), when };
    }
  }

  const isQuestion =
    /\?$/.test(text) ||
    /^(what|when|where|who|whom|why|how|which|did|do|does|is|are|was|were|have|has|can|could|should|tell me|show me|find|list|summari[sz]e everything|give me)\b/i.test(text);

  if (actionHits > 0 && !(isQuestion && actionHits === 0)) {
    if (!isQuestion || compound) return { type: "plan", instruction: text };
  }
  return { type: "question", query: text };
}

function upperFirst(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Pulls the useful search words out of a question (drops stop words). */
export function searchTerms(question: string) {
  const stop = new Set(
    "a an the and or but of to in on at for with about from by is are was were be been being do does did what when where who whom why how which that this these those i me my we our you your it its they them their there here have has had can could should would will shall may might must please tell show find give us any all".split(
      " ",
    ),
  );
  return question
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stop.has(w));
}

/** Rough time scoping from phrases like "last Tuesday" or "this week". */
export function timeScope(question: string, timeZone: string, now = new Date()) {
  const lower = question.toLowerCase();
  const day = 86_400_000;
  if (/\btoday'?s?\b/.test(lower)) return new Date(now.getTime() - day);
  if (/\byesterday\b/.test(lower)) return new Date(now.getTime() - 2 * day);
  if (/\bthis week\b/.test(lower)) return new Date(now.getTime() - 7 * day);
  if (/\blast week\b/.test(lower)) return new Date(now.getTime() - 14 * day);
  if (/\bthis month\b/.test(lower)) return new Date(now.getTime() - 31 * day);
  const parsed = /\blast (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.exec(lower);
  if (parsed) {
    const when = parseWhen(`last ${parsed[1]}`, { timeZone, now });
    if (when) return new Date(when.date.getTime() - day);
  }
  return null;
}
