export type Feature = {
  slug: string;
  name: string;
  eyebrow: string;
  title: string;
  /** Phrase of the title shown in colour. */
  accent: string;
  metaTitle: string;
  description: string;
  keywords: string[];
  demo: "dictation" | "memory" | "assist" | "act" | "paste" | "record";
  steps: [string, string][];
  details: [string, string][];
  faq: { q: string; a: string }[];
};

export const features: Feature[] = [
  {
    slug: "ai-dictation",
    name: "AI dictation",
    eyebrow: "AI dictation for Mac and Windows",
    title: "Talk at the speed you think. Write in any app.",
    accent: "Write in any app.",
    metaTitle: "AI Dictation for Mac and Windows: Talk, Get Polished Text in Any App | ResolveX",
    description:
      "Hold a shortcut, speak naturally, and ResolveX inserts clean, punctuated text at your cursor in Mail, Slack, Notion, Docs or your editor. Filler removal and corrections run on your Mac.",
    keywords: ["AI dictation Mac", "voice to text", "dictation app", "voice typing", "speech to text any app", "Wispr Flow alternative"],
    demo: "dictation",
    steps: [
      ["Hold the shortcut", "Right Option by default — or set your own. A small indicator shows ResolveX is listening, and only while you hold it."],
      ["Speak naturally", "Pause, restart, say “scratch that” or “new paragraph”. Filler words and false starts are removed on your Mac."],
      ["Let go", "Polished text appears at your cursor. Not right? ⌘Z undoes it, or select it and say “make this shorter”."],
    ],
    details: [
      ["Writing styles", "Natural (on device, free), Polished, Concise and Professional. Switch per dictation or set a default."],
      ["Voice commands", "Select text and say “rewrite this professionally”, “turn this into bullets” or “translate to Spanish”."],
      ["Personal vocabulary", "Teach it names, products and jargon — and what it tends to mishear — so they're always spelled your way."],
      ["On-device or cloud", "Run speech recognition with an on-device Whisper model, or use fast cloud recognition on older machines."],
      ["Works where you type", "Inserts through the macOS clipboard and a paste keystroke, then restores your clipboard. Needs Accessibility permission."],
      ["Languages", "English is validated; other major languages work with cloud recognition and are labelled as beta."],
    ],
    faq: [
      { q: "Does ResolveX dictation work offline?", a: "Clean-up always runs on your Mac. With on-device recognition enabled, transcription works without a network connection too; polished styles need the cloud." },
      { q: "How is this different from macOS Dictation?", a: "ResolveX removes filler words and false starts, understands spoken corrections, applies your vocabulary and writing style, and can rewrite selected text by voice — then remembers nothing you don't want it to." },
      { q: "Is my voice recorded?", a: "Audio is captured only while you hold the shortcut. In cloud mode it's sent for transcription and not stored; dictated text is kept in your history only if you leave that setting on." },
    ],
  },
  {
    slug: "ai-memory",
    name: "AI memory",
    eyebrow: "Your AI second brain",
    title: "A second brain that shows its sources.",
    accent: "shows its sources.",
    metaTitle: "AI Second Brain: Ask Your Meetings and Notes Anything | ResolveX",
    description:
      "ResolveX turns meetings, voice notes and documents into searchable memory: people, projects, decisions and commitments. Ask in plain words and get answers linked to the exact source.",
    keywords: ["AI second brain", "personal AI memory", "second brain app", "AI notes search", "ask your notes", "TwinMind alternative"],
    demo: "memory",
    steps: [
      ["Capture on purpose", "Record a meeting, save a voice note, write a note or import a PDF, DOCX or transcript."],
      ["ResolveX organises it", "Summaries, decisions, commitments, people, projects and dates — each linked to where it was said."],
      ["Ask anything later", "“What did we decide about pricing?” Answers cite their sources, and say so when nothing matches."],
    ],
    details: [
      ["Source-linked answers", "Every claim points to the meeting, note or document and the timestamp it came from."],
      ["Suggestions, not assumptions", "Inferred decisions and tasks are “suggested” until you confirm them. Unconfirmed items are flagged in answers."],
      ["People & projects", "Automatic pages for the people and projects you mention, with a timeline of everything related."],
      ["Hybrid search", "Keyword and meaning-based search together, so the right moment surfaces even with different wording."],
      ["Full control", "Correct, confirm, delete or export any memory. Exclude a capture from answers with one switch."],
      ["Workspace isolation", "Each workspace's memory is isolated at the database level."],
    ],
    faq: [
      { q: "What if the answer isn't in my memory?", a: "ResolveX tells you it couldn't find it instead of guessing. It never invents meetings, people or decisions." },
      { q: "Does ResolveX remember everything I do?", a: "No. It only remembers what you deliberately capture. There is no background screen or audio recording." },
      { q: "Can I delete a memory?", a: "Yes — individually, by deleting the capture it came from, or everything at once by deleting your account." },
    ],
  },
  {
    slug: "meeting-notes",
    name: "Meeting notes",
    eyebrow: "AI meeting notes",
    title: "Leave the meeting with the work already started.",
    accent: "already started.",
    metaTitle: "AI Meeting Notes — Transcripts, Decisions & Action Items | ResolveX",
    description:
      "Record meetings intentionally and get a transcript, summary, decisions, action items with owners and deadlines, and a ready follow-up draft — all linked into searchable memory.",
    keywords: ["AI meeting notes", "meeting transcription", "meeting summary app", "action items from meetings", "AI note taker"],
    demo: "record",
    steps: [
      ["Start recording", "ResolveX notices the Zoom, Meet, Teams or Webex call and offers to record. Confirm participants know, and a red indicator stays on until you stop."],
      ["Transcribed as you go", "Audio is processed in short sections and saved continuously, so a dropped connection never loses the meeting."],
      ["Summary and follow-up", "Decisions, action items, owners and dates — then draft the follow-up email in one click."],
    ],
    details: [
      ["Reliable speaker labels", "The Mac app records your mic and the meeting's audio separately, so “You” vs “Others” is never guessed."],
      ["Works with any meeting app", "Zoom, Meet, Teams, Webex or in person. On the web, capture a browser tab's audio."],
      ["Upload recordings", "Drop in an MP3, M4A or video file — decoded on your device and transcribed in pieces."],
      ["Import from Zoom and Meet", "Connect Zoom or Google Meet and import cloud transcripts in a click — or drop in VTT/SRT files."],
      ["Live help during the call", "Ask “What should I say?” or “Summarise so far” — grounded in the transcript as it's recorded."],
      ["Your retention rules", "Keep audio for 0, 7, 30 or 90 days. Transcripts stay until you delete them."],
      ["No bots join your call", "ResolveX records from your device. Nothing joins the meeting as a participant."],
    ],
    faq: [
      { q: "Do I need to tell people I'm recording?", a: "Yes. ResolveX asks you to confirm participants have been informed before every meeting recording. Recording laws vary by location." },
      { q: "Can it capture system audio on Mac?", a: "Yes, in the Mac app on macOS 13+ with Screen & System Audio Recording permission. Without it, ResolveX records your microphone and tells you so." },
      { q: "How accurate are the action items?", a: "They're extracted only when supported by the transcript, include the quote they came from, and start as suggestions you accept or dismiss." },
    ],
  },
  {
    slug: "ai-work-assistant",
    name: "Screen assistant",
    eyebrow: "Contextual AI assistant",
    title: "Ask about what’s on your screen — when you choose to share it.",
    accent: "when you choose to share it.",
    metaTitle: "Contextual AI Work Assistant — Help With What's On Screen | ResolveX",
    description:
      "Select text or share one window, then ask. ResolveX explains errors, drafts replies and summarises documents, combining what you're looking at with what it remembers. Nothing is captured until you ask.",
    keywords: ["AI work assistant", "AI screen assistant", "contextual AI", "explain this error", "AI email reply", "Cluely alternative"],
    demo: "assist",
    steps: [
      ["Press the shortcut", "Ask with the selected text, or explicitly share a snapshot of your screen. A visible indicator shows what's shared."],
      ["Ask in plain words", "“Explain this error.” “Reply to this using last week’s notes.” “Summarise this document.”"],
      ["Use the answer", "Copy it, insert it at your cursor, or turn it into an action you approve."],
    ],
    details: [
      ["Selection first", "Selected text is the cheapest, most private context. Screenshots are only taken when you click Share."],
      ["Memory-aware", "Answers can draw on your meetings and notes, with citations."],
      ["Sensitive fields respected", "ResolveX never reads password fields or payment forms, and never captures in the background."],
      ["Stop instantly", "One click removes shared context. Nothing is kept unless you save it."],
    ],
    faq: [
      { q: "Can people see ResolveX when I share my screen?", a: "By default, yes — like any app. If you turn on Private overlay, ResolveX's own panels are excluded from screen sharing and recordings in most apps, like presenter notes. Recording is never hidden from you, and meeting recording always requires confirming participants were told." },
      { q: "Can it help me during a live meeting?", a: "Yes. While a meeting is recording, ask “What should I say?”, “Summarise so far” or anything else — answers are grounded in the transcript so far and your memory." },
      { q: "What's sent to the cloud?", a: "Only the selection or the single screenshot you share with that question, plus relevant memory excerpts." },
    ],
  },
  {
    slug: "follow-ups",
    name: "Actions & follow-ups",
    eyebrow: "ResolveX Actions",
    title: "From “I should follow up” to done. With your approval.",
    accent: "With your approval.",
    metaTitle: "AI Follow-ups — Drafts, Reminders & Calendar Actions You Approve | ResolveX",
    description:
      "Say what needs doing. ResolveX finds the context, drafts the email, prepares reminders and calendar invites, and executes each step through your own accounts only after you approve it.",
    keywords: ["AI follow up email", "meeting follow up", "AI task extraction", "AI reminders", "AI executive assistant"],
    demo: "act",
    steps: [
      ["Say it", "“Summarise today’s meeting, draft a follow-up to Dana and remind me to call her Friday.”"],
      ["Review the plan", "Each step shows its evidence and status: proposed, approved, running, done or failed."],
      ["Approve", "Send via Gmail or Outlook, create the event, set the reminder. Each runs once and the result is recorded."],
    ],
    details: [
      ["Honest states", "A draft is labelled a draft. A suggestion isn't a reminder. Failures say what happened."],
      ["Exactly once", "Approved actions are claimed atomically, so a double-click or a retry can't send twice."],
      ["Your accounts", "Gmail, Google Calendar, Outlook, Slack and Todoist through your own connections, disconnectable any time."],
      ["Time zones handled", "Dates like “Friday 3pm” are resolved locally in your time zone, not guessed by a model."],
    ],
    faq: [
      { q: "Can ResolveX send emails without asking?", a: "No. Anything that leaves ResolveX — emails, invites, messages — runs only after you approve that specific step." },
      { q: "What if an action fails?", a: "It's marked failed with the reason. If it's unclear whether the provider completed it, we tell you to check before retrying." },
    ],
  },
  {
    slug: "smart-paste",
    name: "Smart Paste",
    eyebrow: "Smart Paste",
    title: "Copy once. Paste it the way the next app wants it.",
    accent: "the next app wants it.",
    metaTitle: "Smart Paste — Reformat Your Clipboard for Any App | ResolveX",
    description:
      "Turn spreadsheet rows into a Markdown or Slack table, notes into an email, JSON into readable text. Structural transforms run instantly on your Mac; or hold the shortcut and say what to change.",
    keywords: ["smart paste", "clipboard formatter", "paste as markdown table", "AI clipboard", "clipboard manager AI"],
    demo: "paste",
    steps: [
      ["Copy anything", "A table, an email, notes, JSON, a list of links."],
      ["Press ⌃⌥V", "ResolveX suggests transforms based on what you copied and the app you're in."],
      ["Paste, reshaped", "Pick one — or hold the shortcut and say “make this a friendly reply”. Pasted on release."],
    ],
    details: [
      ["On-device transforms", "Tables, lists, CSV, JSON, case, line unwrapping, de-duplication — free and instant."],
      ["Language transforms", "Reword, shorten, make professional, turn notes into an email, translate — one quick cloud call."],
      ["Context-aware", "Different suggestions for Slack, Gmail, Notion, Sheets, your editor or a chat assistant."],
      ["Private history", "Clipboard history stays on your Mac and is cleared when you quit."],
    ],
    faq: [
      { q: "Does Smart Paste read my clipboard all the time?", a: "No. It reads the clipboard only when you press the Smart Paste shortcut." },
      { q: "Which transforms are free?", a: "All structural transforms run on your device and never count toward limits. Language transforms count as AI requests." },
    ],
  },
];

export function getFeature(slug: string) {
  return features.find((f) => f.slug === slug);
}
