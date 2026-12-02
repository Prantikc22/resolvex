import type { TransformId } from "@/lib/text/smart-paste";

/**
 * Free tools. Every one runs entirely in the visitor's browser — no server
 * calls, no AI calls — so they cost nothing to operate.
 */
export type Tool = {
  slug: string;
  name: string;
  title: string;
  description: string;
  keywords: string[];
  kind: "typing" | "meetingCost" | "timeSaved" | "dictation" | "fillers" | "text";
  transforms?: { id: TransformId; label: string }[];
  placeholder?: string;
  sample?: string;
  steps: string[];
  faq: { q: string; a: string }[];
  cta: string;
};

export const tools: Tool[] = [
  {
    slug: "typing-speed-test",
    name: "Typing speed test",
    title: "Typing speed test — check your WPM in 60 seconds",
    description: "Free typing speed test. See your words per minute and accuracy, and how much time you'd save by speaking instead (most people speak about 150 wpm).",
    keywords: ["typing speed test", "wpm test", "words per minute test", "typing test"],
    kind: "typing",
    steps: ["Click into the box and start typing the passage.", "The timer starts with your first keystroke.", "See your WPM, accuracy and the time speaking would save you."],
    faq: [
      { q: "What is a good typing speed?", a: "Around 40 words per minute is typical. 60+ is fast, and professional typists reach 75–100. Speaking is usually around 150 words per minute." },
      { q: "How is WPM calculated?", a: "Correct characters typed divided by five (the standard word length), per minute of typing." },
    ],
    cta: "Talk at 150 wpm instead — ResolveX turns speech into clean text in any app.",
  },
  {
    slug: "meeting-cost-calculator",
    name: "Meeting cost calculator",
    title: "Meeting cost calculator — what does this meeting really cost?",
    description: "Free meeting cost calculator. Enter attendees, average salary and length to see the real cost of a meeting — per meeting, per week and per year.",
    keywords: ["meeting cost calculator", "cost of meetings", "meeting cost", "how much does a meeting cost"],
    kind: "meetingCost",
    steps: ["Enter how many people attend.", "Enter their average annual salary and the meeting length.", "Add how often it repeats to see the yearly cost."],
    faq: [
      { q: "How is meeting cost calculated?", a: "Attendees × hourly cost × meeting hours. Hourly cost is annual salary divided by about 2,080 working hours, multiplied by an overhead factor you can adjust." },
      { q: "How do I make meetings cheaper?", a: "Shorter agendas, fewer attendees, and making sure decisions and follow-ups are captured so the same meeting doesn't happen twice." },
    ],
    cta: "Make every meeting count — ResolveX keeps the decisions and sends the follow-ups.",
  },
  {
    slug: "time-saved-calculator",
    name: "Time saved calculator",
    title: "How much time could voice and AI follow-ups save you?",
    description: "Estimate the hours you'd get back each week by dictating instead of typing, letting AI take meeting notes, and drafting follow-ups automatically. Transparent assumptions.",
    keywords: ["time saved calculator", "productivity calculator", "how much time do I spend typing"],
    kind: "timeSaved",
    steps: ["Tell us roughly how much you write and how many meetings you have.", "Adjust your typing speed.", "See the weekly and yearly hours you'd get back, with the maths shown."],
    faq: [{ q: "Are these numbers guaranteed?", a: "No — they're estimates using the assumptions shown on the page. Change them to match how you work." }],
    cta: "Get those hours back with ResolveX — free to start.",
  },
  {
    slug: "online-dictation",
    name: "Online dictation",
    title: "Free online dictation — voice typing in your browser",
    description: "Speak and get clean text instantly. Free voice typing that removes filler words and handles “new line” and “scratch that”. Works in Chrome, Edge and Safari.",
    keywords: ["online dictation", "voice typing online", "speech to text free", "voice to text online"],
    kind: "dictation",
    steps: ["Click Start and allow the microphone.", "Speak naturally — say “new line” or “scratch that” as you go.", "Copy the cleaned-up text."],
    faq: [
      { q: "Is this really free?", a: "Yes. Recognition uses your browser's built-in speech service, and the clean-up runs on your device." },
      { q: "Does it work in every app?", a: "This page works in the browser. The ResolveX Mac app does the same in every app, with better accuracy and writing styles." },
    ],
    cta: "Want this in every app? Hold a key and talk with ResolveX for Mac.",
  },
  {
    slug: "filler-word-remover",
    name: "Filler word remover",
    title: "Filler word remover — clean up transcripts in one click",
    description: "Remove um, uh, “you know”, repeated words and false starts from transcripts and dictation. Also applies “scratch that” corrections and spoken punctuation. Runs in your browser.",
    keywords: ["filler word remover", "remove um and uh from transcript", "clean up transcript", "transcript cleaner"],
    kind: "fillers",
    placeholder: "Paste a transcript…",
    sample: "Um, so, hey team, uh, quick update. We're going to move the review to Thursday, scratch that, Friday, because, you know, design needs one more day. New paragraph. Thanks everyone.",
    steps: ["Paste your transcript or dictated text.", "It's cleaned instantly in your browser.", "Copy the result."],
    faq: [{ q: "Does it change my meaning?", a: "It removes filler sounds and stutters, and only drops “like”, “basically” or “you know” where they're set off as fillers — not when they carry meaning." }],
    cta: "ResolveX does this automatically every time you dictate.",
  },
  {
    slug: "table-to-markdown",
    name: "Table to Markdown",
    title: "Table to Markdown converter — paste from Excel or Sheets",
    description: "Convert a table copied from Excel, Google Sheets or a CSV into a clean Markdown table — for Notion, GitHub, ChatGPT and docs. Free, instant, in your browser.",
    keywords: ["table to markdown", "excel to markdown", "csv to markdown table", "google sheets to markdown"],
    kind: "text",
    transforms: [
      { id: "markdown_table", label: "Markdown table" },
      { id: "aligned_table", label: "Plain-text table" },
      { id: "csv", label: "CSV" },
    ],
    placeholder: "Paste cells copied from Excel or Sheets, or CSV…",
    sample: "Team\tTickets\tOpen\nDesign\t12\t3\nBackend\t27\t9\nMobile\t8\t1",
    steps: ["Copy cells from your spreadsheet.", "Paste them into the box.", "Copy the Markdown table."],
    faq: [{ q: "Which formats can I paste?", a: "Tab-separated cells (what Excel and Sheets copy), comma- or semicolon-separated CSV, and existing Markdown tables." }],
    cta: "With ResolveX Smart Paste, this happens as you paste — in any app.",
  },
  {
    slug: "slack-table-formatter",
    name: "Slack table formatter",
    title: "Format a table for Slack — aligned and readable",
    description: "Slack doesn't render tables. Paste spreadsheet cells and get a neatly aligned table in a code block that reads perfectly in Slack and Teams.",
    keywords: ["slack table", "paste table into slack", "format table for slack", "teams table formatting"],
    kind: "text",
    transforms: [{ id: "aligned_table", label: "Slack-ready table" }, { id: "markdown_table", label: "Markdown table" }],
    placeholder: "Paste cells copied from a spreadsheet…",
    sample: "Owner\tTask\tDue\nPriya\tPress list\tWed\nYou\tRevised pricing\tThu\nArjun\tDiscount tiers\tFri",
    steps: ["Copy cells from your spreadsheet.", "Paste them here.", "Copy the aligned block and paste into Slack."],
    faq: [{ q: "Why a code block?", a: "Slack uses a proportional font everywhere except code blocks, so columns only line up inside one." }],
    cta: "ResolveX Smart Paste knows you're in Slack and does this automatically.",
  },
  {
    slug: "json-formatter",
    name: "JSON formatter",
    title: "JSON formatter & validator — pretty-print instantly",
    description: "Paste JSON to validate and pretty-print it, or collapse it to a single line. Runs in your browser — your data never leaves your device.",
    keywords: ["json formatter", "json pretty print", "json validator", "format json online"],
    kind: "text",
    transforms: [{ id: "json_pretty", label: "Pretty-print" }, { id: "single_line", label: "Single line" }],
    placeholder: "Paste JSON…",
    sample: '{"meeting":"Northwind weekly","decisions":["Launch moves to Friday"],"owners":{"pricing":"you","press":"Priya"}}',
    steps: ["Paste your JSON.", "Choose pretty-print or single line.", "Copy the result."],
    faq: [{ q: "Is my JSON uploaded?", a: "No. Formatting happens entirely in your browser." }],
    cta: "Engineers: ResolveX also explains errors on your screen and dictates PR descriptions.",
  },
  {
    slug: "remove-line-breaks",
    name: "Remove line breaks",
    title: "Remove line breaks — fix text copied from PDFs and email",
    description: "Join hard-wrapped lines into clean paragraphs. Perfect for text copied from PDFs, emails and terminals. Keeps real paragraph breaks.",
    keywords: ["remove line breaks", "remove line breaks from text", "fix pdf copy paste", "unwrap text"],
    kind: "text",
    transforms: [{ id: "unwrap", label: "Join into paragraphs" }, { id: "single_line", label: "One single line" }, { id: "plain", label: "Clean plain text" }],
    placeholder: "Paste text with broken lines…",
    sample: "We agreed to move the launch to\nFriday so that design has one more\nday on the onboarding screens.\n\nPriya will update the press\nlist by Wednesday.",
    steps: ["Paste the text.", "Pick paragraphs or a single line.", "Copy the clean text."],
    faq: [{ q: "Will it merge my paragraphs?", a: "No — blank lines are kept as paragraph breaks unless you choose “One single line”." }],
    cta: "ResolveX Smart Paste unwraps text as you paste it, anywhere.",
  },
  {
    slug: "case-converter",
    name: "Case converter",
    title: "Case converter — Sentence case, Title Case, UPPER, lower",
    description: "Convert text to sentence case, title case, uppercase or lowercase instantly. Free and private — runs in your browser.",
    keywords: ["case converter", "title case converter", "sentence case", "uppercase to lowercase"],
    kind: "text",
    transforms: [
      { id: "sentence_case", label: "Sentence case" },
      { id: "title_case", label: "Title Case" },
      { id: "uppercase", label: "UPPERCASE" },
      { id: "lowercase", label: "lowercase" },
    ],
    placeholder: "Paste or type text…",
    sample: "THE STATE OF THE LAUNCH: WHAT WE DECIDED AND WHAT HAPPENS NEXT",
    steps: ["Paste text.", "Pick a case.", "Copy the result."],
    faq: [{ q: "How does Title Case handle small words?", a: "Short words like “a”, “of” and “the” stay lowercase unless they start the title." }],
    cta: "ResolveX suggests the right transform for the app you're pasting into.",
  },
  {
    slug: "remove-duplicate-lines",
    name: "Remove duplicate lines",
    title: "Remove duplicate lines and sort a list",
    description: "Delete duplicate lines (case-insensitive) and optionally sort a list alphabetically. Free, instant, private.",
    keywords: ["remove duplicate lines", "dedupe list", "sort lines alphabetically", "remove duplicates from list"],
    kind: "text",
    transforms: [{ id: "dedupe_lines", label: "Remove duplicates" }, { id: "sort_lines", label: "Sort A–Z" }, { id: "numbered", label: "Number the list" }, { id: "bullets", label: "Bulleted list" }],
    placeholder: "One item per line…",
    sample: "dana@northwind.co\narjun@northwind.co\nDana@northwind.co\npriya@resolvex.test\narjun@northwind.co",
    steps: ["Paste one item per line.", "Remove duplicates, sort or format.", "Copy the list."],
    faq: [{ q: "Is it case-sensitive?", a: "No — “Dana” and “dana” count as duplicates; the first one is kept." }],
    cta: "ResolveX turns lists from your meetings into tasks automatically.",
  },
  {
    slug: "extract-emails-and-links",
    name: "Extract emails & links",
    title: "Extract email addresses and links from any text",
    description: "Pull every email address or URL out of a block of text — deduplicated, one per line. Runs in your browser.",
    keywords: ["extract emails from text", "email extractor", "extract urls from text", "link extractor"],
    kind: "text",
    transforms: [{ id: "extract_emails", label: "Emails" }, { id: "extract_urls", label: "Links" }],
    placeholder: "Paste an email thread, document or page…",
    sample: "Thanks Dana (dana@northwind.co) — deck is at https://example.com/deck and the press list is at https://example.com/press. Loop in arjun@northwind.co.",
    steps: ["Paste any text.", "Choose emails or links.", "Copy the clean list."],
    faq: [{ q: "Do you store what I paste?", a: "No. Nothing is sent anywhere — extraction runs locally." }],
    cta: "ResolveX remembers people and their emails from your meetings, for follow-ups.",
  },
];

export function getTool(slug: string) {
  return tools.find((t) => t.slug === slug);
}
