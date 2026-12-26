/**
 * Practical guides for questions people actually search. Each one answers
 * the question first (for answer engines), then gives steps that work with
 * any tool, then says plainly where ResolveX fits.
 */
export type Guide = {
  slug: string;
  title: string;
  question: string;
  answer: string;
  description: string;
  sections: { heading: string; body?: string; steps?: string[] }[];
  withResolveX: string;
  related: { label: string; href: string }[];
  keywords: string[];
};

export const GUIDES_UPDATED = "December 2026";

export const guides: Guide[] = [
  {
    slug: "best-ai-second-brain-apps",
    title: "The best AI second brain apps",
    question: "What is the best AI second brain app?",
    answer: "It depends on what you want remembered. ResolveX is best for work conversations: it remembers meetings, voice notes and documents, finds the email replies you owe and drafts follow-ups. Notion suits teams who like building their own system, Obsidian suits people who want private files on their own computer, and NotebookLM suits research across documents you upload.",
    description: "What an AI second brain is, how to choose one, and an honest short list: ResolveX, Notion, Obsidian, NotebookLM and TwinMind.",
    sections: [
      { heading: "What is an AI second brain?", body: "An app that keeps what you hear, say and read, so you don't have to. A normal notes app stores what you type and waits for you to find it. An AI second brain captures it with less effort, answers questions about it in plain words, and shows where each answer came from." },
      { heading: "What to compare", steps: ["What does it capture: typed notes, documents, meetings, voice, email?", "How much filing do you have to do yourself?", "Do answers link back to the source?", "Does it help you act, or only remember?", "Where is your data kept, and can you export or host it?"] },
      { heading: "The short list", steps: ["ResolveX: best for people whose work happens in calls and email. Remembers conversations and follows them up.", "Notion: best for teams who want documents, databases and AI in one shared place.", "Obsidian: best for private notes in plain files you own, if you enjoy setting things up.", "NotebookLM: best for questions about a set of documents you upload.", "TwinMind: best for capturing conversations through the whole day."] },
    ],
    withResolveX: "ResolveX records meetings with no bot, takes voice notes and dictation in any app, and answers from all of it with sources. Inbox Closer then finds the replies you still owe. It runs on Mac, Windows, iPhone, Android and the web, and it's open source.",
    related: [{ label: "How AI memory works", href: "/features/ai-memory" }, { label: "vs TwinMind", href: "/compare/twinmind" }, { label: "Inbox Closer", href: "/inbox-closer" }],
    keywords: ["best AI second brain app", "AI second brain", "second brain app", "what is an AI second brain", "personal AI memory app"],
  },
  {
    slug: "find-emails-you-forgot-to-reply-to",
    title: "How to find emails you forgot to reply to",
    question: "How do I find emails I haven't replied to?",
    answer: "Neither Gmail nor Outlook has one button for it. In Gmail, search your inbox for older messages sent straight to you, such as “in:inbox to:me older_than:2d -category:promotions”, then check the ones without your reply. For promises you made, search your sent mail for phrases like “I'll send”. An AI tool such as Inbox Closer does both checks for you and drafts the replies.",
    description: "Searches you can paste into Gmail and Outlook to find unanswered emails and forgotten promises, plus a way to stop doing it by hand.",
    sections: [
      { heading: "In Gmail", steps: ["Search: in:inbox to:me older_than:2d newer_than:30d -category:promotions -category:social", "Open anything with a question in it and check whether your reply is the last message.", "Search your promises: in:sent newer_than:30d (\"I'll send\" OR \"get back to you\" OR \"by Friday\")", "Star what still needs an answer, and reply to the oldest first."] },
      { heading: "In Outlook", steps: ["Open your inbox and filter to messages sent to you.", "Look for messages without the small reply arrow, which marks the ones you've answered.", "Search Sent Items for “I'll send” and “get back to you”.", "Flag the ones still open so they show up in your tasks."] },
      { heading: "Why they slip through", body: "Most forgotten emails were read. You opened one between meetings, meant to answer later, and it stopped looking new. Unread counts can't show you those." },
    ],
    withResolveX: "Inbox Closer checks your Gmail or Outlook for unanswered questions, promises you made and people who went quiet. It drafts each reply when you tap, and sends only when you say so. The free plan scans once a week.",
    related: [{ label: "Inbox Closer", href: "/inbox-closer" }, { label: "vs Inbox Zero", href: "/compare/inbox-zero" }, { label: "Follow-up email after a meeting", href: "/guides/draft-follow-up-email-after-meeting" }],
    keywords: ["find emails I haven't replied to", "unanswered emails Gmail", "emails I forgot to reply to", "find unanswered emails Outlook"],
  },
  {
    slug: "record-meetings-without-a-bot",
    title: "How to record a meeting without a bot joining",
    question: "Can you record Zoom, Google Meet or Teams without a notetaker bot joining the call?",
    answer: "Yes. Instead of sending a bot participant into the call, record the meeting audio on your own computer — your microphone plus the system audio coming out of your speakers. Nobody sees an extra attendee. You should still tell participants you're recording; that's the law in many places and simply good manners.",
    description: "Bot-free meeting recording explained: how it works on Mac, how it compares to notetaker bots, and what to tell participants.",
    sections: [
      { heading: "Why people want to avoid bots", body: "A bot shows up as a named participant. Clients ask who it is, some companies block them, and conversations get guarded once people see “Notetaker” in the attendee list. Bots also can't join in-person meetings or phone calls." },
      { heading: "How bot-free recording works", body: "Your computer already hears both sides of the call: your voice through the microphone, everyone else through system audio. A desktop app captures both streams locally, then transcribes them — on your device or in the cloud — and separates speakers." },
      { heading: "Steps", steps: ["Install a desktop recorder that captures system audio (on macOS this needs the Screen & System Audio Recording permission).", "Join your call in Zoom, Meet or Teams as usual.", "Tell participants you're taking notes or recording.", "Start recording in the desktop app, not in the meeting tool.", "Stop at the end; review the transcript, summary and action items."] },
      { heading: "Trade-offs to know", body: "Bot-free recording only captures what your computer plays, so if you drop off the call it stops too. Speaker names are inferred from voices rather than taken from the meeting platform, so they can need a quick correction." },
    ],
    withResolveX: "ResolveX notices when a Zoom, Meet or Teams call starts on your Mac and offers to record it — it never starts on its own. No bot joins. Afterwards you get decisions, action items and promises with the exact quote and time, plus drafted follow-ups you approve.",
    related: [{ label: "AI meeting notes", href: "/features/meeting-notes" }, { label: "What is bot-free recording?", href: "/guides/what-is-bot-free-meeting-recording" }],
    keywords: ["record meeting without bot", "bot-free AI notetaker", "record zoom without bot", "meeting recorder no bot"],
  },
  {
    slug: "what-is-bot-free-meeting-recording",
    title: "What is bot-free meeting recording?",
    question: "What does “bot-free” mean for an AI notetaker?",
    answer: "Bot-free means the notetaker records from your own device instead of joining the call as an extra participant. It captures your microphone and the call's audio locally, so the meeting looks exactly as it would without it.",
    description: "A plain explanation of bot-free meeting recording, how it differs from notetaker bots, and when each makes sense.",
    sections: [
      { heading: "Bot vs bot-free", body: "A bot is a virtual participant that the meeting platform admits into the call; it records server-side and needs an invite. Bot-free recording happens on your laptop or phone, needs no invite, and works for any app — including calls in a browser, WhatsApp calls and in-person meetings." },
      { heading: "When a bot still makes sense", body: "If you want a recording of a meeting you won't attend, a bot can join on your behalf. Bot-free tools need you, or your device, to be there." },
      { heading: "Privacy", body: "Bot-free does not mean secret. Participants should still know they're being recorded. What it removes is the awkward extra attendee — not the courtesy of telling people." },
    ],
    withResolveX: "ResolveX is bot-free on Mac and iPhone. It asks you to confirm participants were told before a recording starts.",
    related: [{ label: "Record meetings without a bot", href: "/guides/record-meetings-without-a-bot" }, { label: "Security", href: "/security" }],
    keywords: ["what is bot-free meeting recording", "bot free notetaker", "AI notetaker without bot"],
  },
  {
    slug: "ai-meeting-notes-for-zoom",
    title: "How to get AI meeting notes for Zoom",
    question: "How do I get AI notes from a Zoom meeting?",
    answer: "You have three options: Zoom's own AI Companion (if your plan includes it), a notetaker bot that joins the meeting, or a desktop app that records Zoom from your computer without joining. If you want notes that connect to your other meetings and follow-ups, use a tool that keeps a searchable memory across calls.",
    description: "Three ways to get AI notes from Zoom calls, with the pros and cons of each.",
    sections: [
      { heading: "Option 1: Zoom AI Companion", body: "Built into Zoom on eligible plans. Good summaries, but they stay inside Zoom and only cover Zoom meetings." },
      { heading: "Option 2: A notetaker bot", body: "Invite a bot to the meeting. Works without your computer, but the bot is visible to everyone and some organisations block them." },
      { heading: "Option 3: Record from your Mac", body: "A desktop app records the call audio locally. No bot, and the same tool can cover Meet, Teams and in-person meetings." },
      { heading: "Already have Zoom cloud recordings?", body: "If you record to the Zoom cloud, some tools can import those transcripts directly so past meetings become searchable too." },
    ],
    withResolveX: "ResolveX records Zoom from your Mac without a bot, and can import your Zoom cloud recordings and transcripts once you connect Zoom. Every call joins one memory you can ask questions of, with sources.",
    related: [{ label: "AI meeting notes", href: "/features/meeting-notes" }, { label: "Google Meet notes", href: "/guides/ai-meeting-notes-for-google-meet" }, { label: "Teams notes", href: "/guides/ai-meeting-notes-for-microsoft-teams" }],
    keywords: ["AI notes for Zoom", "Zoom AI notetaker", "Zoom meeting summary", "transcribe Zoom meeting"],
  },
  {
    slug: "ai-meeting-notes-for-google-meet",
    title: "How to get AI meeting notes for Google Meet",
    question: "How do I transcribe and summarise a Google Meet call?",
    answer: "Use Google Meet's built-in transcripts and Gemini notes if your Workspace plan includes them, invite a notetaker bot, or record the call from your computer with a desktop app. Desktop recording needs no bot and works the same in any browser tab.",
    description: "How to transcribe and summarise Google Meet calls, with or without a bot.",
    sections: [
      { heading: "Built-in options", body: "Some Google Workspace plans include Meet transcripts and AI notes saved to Drive. They're convenient but limited to Meet and to meetings where the feature was turned on." },
      { heading: "Recording from your computer", body: "Because Meet runs in the browser, a desktop recorder captures it like any other call: your mic plus system audio. No extension and no bot is needed." },
      { heading: "Steps", steps: ["Open the Meet call in your browser.", "Let participants know you're taking notes.", "Start your recorder.", "After the call, check decisions and action items before sharing them."] },
    ],
    withResolveX: "ResolveX records Meet from your Mac without a bot, and can import Meet transcripts from your Google account once connected — so even meetings you didn't record locally become searchable.",
    related: [{ label: "AI meeting notes", href: "/features/meeting-notes" }, { label: "Zoom notes", href: "/guides/ai-meeting-notes-for-zoom" }],
    keywords: ["Google Meet AI notes", "transcribe Google Meet", "Google Meet notetaker", "Google Meet summary"],
  },
  {
    slug: "ai-meeting-notes-for-microsoft-teams",
    title: "How to get AI meeting notes for Microsoft Teams",
    question: "How do I get AI notes from Microsoft Teams meetings?",
    answer: "Teams can transcribe meetings, and Copilot summarises them on licensed plans. Without those, record the call from your own computer with a desktop app — it captures Teams audio locally, with no bot, and works for external meetings where you can't control the settings.",
    description: "Getting AI notes from Teams meetings with Copilot, with a bot, or by recording on your own Mac.",
    sections: [
      { heading: "When built-in transcription isn't available", body: "On external calls, the organiser controls transcription. If it's off, a desktop recorder on your side still gives you notes for your own use — after you've told participants." },
      { heading: "Steps", steps: ["Join the Teams meeting in the app or browser.", "Mention you're taking notes.", "Start the desktop recorder.", "Afterwards, review the summary and send the follow-up."] },
    ],
    withResolveX: "ResolveX detects Teams calls on your Mac and offers to record them, with no bot. Notes, decisions and follow-ups land in the same memory as your Zoom and Meet calls.",
    related: [{ label: "AI meeting notes", href: "/features/meeting-notes" }, { label: "Bot-free recording", href: "/guides/record-meetings-without-a-bot" }],
    keywords: ["Microsoft Teams AI notes", "Teams transcription", "Teams notetaker", "Teams meeting summary"],
  },
  {
    slug: "get-action-items-from-meetings",
    title: "How to get action items out of every meeting",
    question: "What's the best way to capture action items from meetings?",
    answer: "Capture three things for every action item: what needs doing, who owns it, and when it's due — ideally with the moment it was agreed. AI notetakers can extract these from a transcript, but treat them as suggestions until someone confirms them.",
    description: "A simple method for capturing owners, deadlines and commitments from meetings, with or without AI.",
    sections: [
      { heading: "The three fields that matter", body: "An action item without an owner is a hope; without a date it's a wish. Write each one as “Owner — task — by when”." },
      { heading: "Steps", steps: ["At the end of the call, read back the action items out loud (it takes one minute).", "Note the owner and date for each.", "Send them in the follow-up within the hour.", "Put your own items in your task list or calendar immediately."] },
      { heading: "Where AI helps", body: "AI can find the commitments people made in passing — “I'll send that over by Thursday” — which are exactly the ones that get lost. Good tools show the quote so you can check it." },
    ],
    withResolveX: "ResolveX pulls decisions, action items and promises out of every call with the exact quote and time, keeps inferred ones marked as “suggested” until you confirm, and can turn yours into reminders or tasks after you approve.",
    related: [{ label: "Follow-ups", href: "/features/follow-ups" }, { label: "Turn notes into tasks", href: "/guides/turn-meeting-notes-into-tasks" }],
    keywords: ["action items from meetings", "how to get action items", "meeting action items AI", "capture decisions and owners"],
  },
  {
    slug: "turn-meeting-notes-into-tasks",
    title: "How to turn meeting notes into tasks",
    question: "How do I turn meeting notes into tasks automatically?",
    answer: "Extract the action items (owner, task, due date), then create tasks only for the ones you own, in the tool you already use. Automation helps, but have a human approve each task so your list doesn't fill with things nobody agreed to.",
    description: "From meeting notes to a clean task list without manual copying.",
    sections: [
      { heading: "Steps", steps: ["Pull the action items out of the notes.", "Filter to items you own.", "Create each as a task with its due date and a link back to the meeting.", "Delegate the rest in your follow-up message."] },
      { heading: "Avoid the noisy-inbox trap", body: "Fully automatic task creation fills your list with half-commitments. A one-click approval step keeps it trustworthy." },
    ],
    withResolveX: "Say “add my action items from the Northwind call to Todoist” and ResolveX prepares each task from what was actually said. You approve; they're created once.",
    related: [{ label: "Follow-ups", href: "/features/follow-ups" }, { label: "Dictation in Todoist", href: "/dictation/todoist" }],
    keywords: ["turn meeting notes into tasks", "meeting notes to tasks", "AI task creation from meetings"],
  },
  {
    slug: "draft-follow-up-email-after-meeting",
    title: "How to write a follow-up email after a meeting",
    question: "What should a meeting follow-up email include?",
    answer: "Thank them, restate what was decided, list next steps with owners and dates, and attach anything you promised. Send it the same day — ideally within an hour, while the conversation is fresh.",
    description: "A follow-up email structure that works, and how to draft one in a minute from your notes.",
    sections: [
      { heading: "A structure that works", steps: ["One line of thanks.", "What we decided (two to four bullets).", "Next steps: owner, task, date.", "Anything you promised to send, attached or linked.", "The next meeting, if there is one."] },
      { heading: "Write it from what was said", body: "The best follow-ups quote the conversation accurately. If your notes include the actual words, draft from them instead of from memory." },
    ],
    withResolveX: "Ask ResolveX to “send Dana the recap” and it drafts the email from the meeting itself, in your Gmail or Outlook, and sends only after you approve it.",
    related: [{ label: "Follow-ups", href: "/features/follow-ups" }, { label: "Dictation in Gmail", href: "/dictation/gmail" }],
    keywords: ["meeting follow-up email", "draft follow-up email from meeting", "AI follow-up email", "meeting recap email"],
  },
  {
    slug: "search-across-all-your-meetings",
    title: "How to search across all your meetings",
    question: "How can I find something someone said in a past meeting?",
    answer: "Keep transcripts from all your meetings in one searchable place, and use a tool that answers questions with the source — the meeting and timestamp — so you can verify it. Keyword search works if you remember the words; question answering works when you only remember the gist.",
    description: "Finding decisions and quotes across months of meetings.",
    sections: [
      { heading: "Why it's hard", body: "Notes live in different tools — Zoom, Meet, Teams, docs, your head. Search only works if everything lands in one place." },
      { heading: "What good answers look like", body: "A good answer cites its source. If the tool can't find it, it should say so rather than guess." },
    ],
    withResolveX: "ResolveX keeps meetings, voice notes and notes in one memory. Ask “what did Maya say about pricing?” and get the answer with the meeting and time it came from — or a plain “not found”.",
    related: [{ label: "AI memory", href: "/features/ai-memory" }, { label: "Use transcripts in ChatGPT or Claude", href: "/guides/use-meeting-transcripts-in-chatgpt-or-claude" }],
    keywords: ["search across meetings", "find what was said in a meeting", "meeting search AI", "meeting memory"],
  },
  {
    slug: "use-meeting-transcripts-in-chatgpt-or-claude",
    title: "How to use your meeting transcripts in ChatGPT or Claude",
    question: "Can ChatGPT or Claude read my meeting notes?",
    answer: "You can paste transcripts in manually, but that's slow and loses context across meetings. A better way is an MCP connection: your AI assistant searches your meeting memory directly when it needs to, and only sees what it asks for.",
    description: "Giving your AI assistant access to your meetings with MCP instead of copy-paste.",
    sections: [
      { heading: "Copy-paste works, once", body: "Pasting one transcript is fine. Asking across ten meetings isn't — the context gets too long and you lose the sources." },
      { heading: "MCP, briefly", body: "The Model Context Protocol lets AI apps like Claude and Cursor call tools you approve. A memory tool lets them search your meetings and get back short, cited excerpts." },
      { heading: "Steps", steps: ["Create a personal access token in your memory tool.", "Add its MCP server to Claude or Cursor's settings.", "Ask questions that need your context; the assistant calls the tool when needed."] },
    ],
    withResolveX: "ResolveX has a built-in MCP server. Connect Claude or Cursor with a personal token you can revoke any time, and they can search your memory with sources.",
    related: [{ label: "Dictation in Claude", href: "/dictation/claude" }, { label: "AI memory", href: "/features/ai-memory" }],
    keywords: ["meeting transcripts in ChatGPT", "Claude meeting notes", "MCP meeting memory", "use transcripts in AI tools"],
  },
  {
    slug: "take-meeting-notes-by-speaking",
    title: "How to take notes by speaking",
    question: "Is it faster to take notes by voice?",
    answer: "For most people, yes: people speak around 130–160 words a minute and type around 40. Voice notes work best when they're transcribed, cleaned up and searchable — otherwise they become audio files nobody replays.",
    description: "Voice notes that you'll actually find again.",
    sections: [
      { heading: "Steps", steps: ["Right after a call or idea, record a short voice note.", "Say the context first: who, what, and why it matters.", "Let it transcribe and tidy itself.", "Search it later by meaning, not file name."] },
      { heading: "Measure yourself", body: "Try our free typing speed test to see your typing speed, then time how long the same note takes to say." },
    ],
    withResolveX: "Voice notes on your Mac or iPhone become searchable memory you can ask questions of — and on-device transcription is unlimited on every plan.",
    related: [{ label: "Typing speed test", href: "/tools/typing-speed-test" }, { label: "AI dictation", href: "/features/ai-dictation" }],
    keywords: ["take notes by speaking", "voice notes app", "speak notes instead of typing", "voice to text notes"],
  },
  {
    slug: "keep-meeting-notes-private",
    title: "How to keep AI meeting notes private",
    question: "How private are AI meeting notetakers?",
    answer: "Check four things: where audio is processed (on device or cloud), whether recordings are stored or deleted, whether your data trains AI models, and who in your company can see the notes. Prefer tools that process on-device where possible and let you delete anything.",
    description: "A practical privacy checklist for AI meeting notes.",
    sections: [
      { heading: "Checklist", steps: ["Is speech recognition available on your device?", "Is audio kept, and can you turn that off?", "Is your content used to train models?", "Are notes private by default within your workspace?", "Can you export and delete everything?"] },
      { heading: "Tell participants", body: "Privacy also means others' privacy. Always tell people when you're recording." },
    ],
    withResolveX: "ResolveX offers on-device transcription on capable Macs, keeps audio only if you choose, doesn't use your content to train AI models, and lets you export or delete anything.",
    related: [{ label: "Security", href: "/security" }, { label: "On-device recording", href: "/guides/what-is-on-device-transcription" }],
    keywords: ["private AI notetaker", "keep meeting notes private", "most private AI notetaker", "AI notetaker privacy"],
  },
  {
    slug: "what-is-on-device-transcription",
    title: "What is on-device transcription?",
    question: "What does on-device transcription mean?",
    answer: "On-device transcription turns speech into text using a model that runs on your own computer, so audio doesn't need to be uploaded. It's private and free to run, but slower on older machines than cloud transcription.",
    description: "How on-device speech recognition works, and when to use cloud instead.",
    sections: [
      { heading: "How it works", body: "Open models such as Whisper run directly on your Mac's CPU or Apple silicon. Bigger models are more accurate but need more memory." },
      { heading: "On-device vs cloud", body: "On-device: private, no per-minute cost, works offline. Cloud: faster on low-powered machines and usually best for long meetings." },
    ],
    withResolveX: "ResolveX picks a Whisper model sized for your Mac and lets you choose on-device or cloud per task. On-device transcription doesn't count toward any limit.",
    related: [{ label: "Security", href: "/security" }, { label: "AI dictation", href: "/features/ai-dictation" }],
    keywords: ["on-device transcription", "local speech to text Mac", "offline dictation Mac", "Whisper on Mac"],
  },
  {
    slug: "what-is-speaker-diarization",
    title: "What is speaker diarization?",
    question: "What is speaker diarization in transcription?",
    answer: "Speaker diarization is working out who spoke when in a recording, so a transcript can be split into speakers. It's inferred from voices, so it can mix up similar voices or people talking over each other.",
    description: "Speaker labels in transcripts, explained, with tips to make them more accurate.",
    sections: [
      { heading: "Tips for better speaker labels", steps: ["Use a decent microphone.", "Avoid talking over each other.", "Rename speakers once after the first meeting.", "Bot-free tools label “You” from your mic channel."] },
    ],
    withResolveX: "ResolveX separates your voice from the call audio and labels other speakers by voice. Labels are best-effort and easy to correct.",
    related: [{ label: "AI meeting notes", href: "/features/meeting-notes" }],
    keywords: ["what is speaker diarization", "who said what in a meeting", "speaker labels transcription"],
  },
  {
    slug: "meeting-notes-vs-minutes-vs-transcript",
    title: "Meeting notes vs minutes vs transcript",
    question: "What's the difference between meeting notes, minutes and a transcript?",
    answer: "A transcript is every word, verbatim. Minutes are the formal record of decisions and actions, often for boards and committees. Notes are an informal, useful summary for the people involved. Most teams need notes plus the ability to check the transcript.",
    description: "Which meeting record you need, and when.",
    sections: [
      { heading: "When to use which", steps: ["Transcript: verifying exact wording, interviews, research.", "Minutes: governance, boards, regulated decisions.", "Notes: day-to-day meetings, follow-ups and action items."] },
    ],
    withResolveX: "ResolveX gives you notes, decisions and action items by default, with the transcript a click away for every quote.",
    related: [{ label: "AI meeting notes", href: "/features/meeting-notes" }, { label: "Action items", href: "/guides/get-action-items-from-meetings" }],
    keywords: ["meeting notes vs minutes", "meeting minutes vs transcript", "what are meeting minutes"],
  },
  {
    slug: "catch-up-on-a-missed-meeting",
    title: "How to catch up on a meeting you missed",
    question: "How do I catch up on a meeting I couldn't attend?",
    answer: "Ask a colleague for the notes, then skim for three things: decisions made, anything assigned to you, and open questions. If the meeting was recorded, ask questions of the transcript instead of watching the recording.",
    description: "Catching up on missed meetings in five minutes.",
    sections: [
      { heading: "Steps", steps: ["Get the notes or transcript.", "Find decisions and anything with your name on it.", "Ask about anything unclear before the next meeting."] },
    ],
    withResolveX: "If a colleague shares notes into your workspace, or the meeting came in from Zoom or Meet, ask ResolveX “what do I need to know from Tuesday's planning call?” and get a cited answer.",
    related: [{ label: "AI memory", href: "/features/ai-memory" }],
    keywords: ["catch up on missed meeting", "missed meeting summary", "what did I miss in the meeting"],
  },
  {
    slug: "best-ai-dictation-apps",
    title: "The best AI dictation apps for Mac",
    question: "What is the best AI dictation app for Mac?",
    answer: "It depends on what you need. Wispr Flow is a polished, dictation-first app. Superwhisper is strong for on-device, customisable modes. Apple Dictation is free and built in. ResolveX is for people who want dictation plus meeting memory and follow-ups in one app.",
    description: "An honest roundup of AI dictation apps for Mac — including when you shouldn't pick ours.",
    sections: [
      { heading: "What to compare", steps: ["Works in every app, or only some?", "Removes filler words and handles corrections?", "On-device option for privacy and cost?", "Custom vocabulary for names and jargon?", "Price, and whether you need other tools alongside it."] },
      { heading: "The short list", steps: ["Wispr Flow — best if you only want dictation, done very well.", "Superwhisper — best for tinkerers who want on-device models and custom modes.", "Apple Dictation — best free option for short messages.", "ResolveX — best if you also want your meetings remembered and follow-ups done."] },
    ],
    withResolveX: "ResolveX's dictation works in any Mac or Windows app, with Natural, Polished, Concise and Professional styles, on-device or cloud, plus Smart Paste — and it's one part of a bigger second brain.",
    related: [{ label: "vs Wispr Flow", href: "/compare/wispr-flow" }, { label: "vs Superwhisper", href: "/compare/superwhisper" }, { label: "vs Apple Dictation", href: "/compare/apple-dictation" }],
    keywords: ["best AI dictation app", "best dictation app for Mac", "best speech to text Mac", "AI voice typing Mac"],
  },
  {
    slug: "best-ai-meeting-notetakers",
    title: "The best AI meeting notetakers",
    question: "What is the best AI meeting notetaker?",
    answer: "If you want no bot, look at Granola or ResolveX. If you want a bot that joins for you, Otter and Fireflies are established choices. If you want real-time help during calls, Cluely focuses on that. ResolveX combines bot-free notes with live help, dictation and follow-ups.",
    description: "An honest roundup of AI meeting notetakers, by what each is best at.",
    sections: [
      { heading: "What to compare", steps: ["Bot or bot-free?", "Which platforms (Zoom, Meet, Teams, in-person)?", "Searchable memory across meetings, with sources?", "Follow-ups and integrations?", "Privacy and on-device options."] },
      { heading: "The short list", steps: ["Granola — clean, bot-free notes that enhance what you jot down.", "Otter — long-standing transcription with a meeting bot.", "Fireflies — bot-based notes with many integrations.", "Cluely — real-time assistance during calls.", "ResolveX — bot-free notes, live in-call help, memory, dictation and approved follow-ups in one app."] },
    ],
    withResolveX: "ResolveX records from your Mac with no bot, suggests answers during the call, remembers every meeting with sources, and drafts follow-ups you approve.",
    related: [{ label: "vs Granola", href: "/compare/granola" }, { label: "vs Otter", href: "/compare/otter" }, { label: "vs Fireflies", href: "/compare/fireflies" }, { label: "vs Cluely", href: "/compare/cluely" }],
    keywords: ["best AI notetaker", "best AI meeting assistant", "best bot-free AI notetaker", "best meeting notes app"],
  },
];

export function getGuide(slug: string) {
  return guides.find((g) => g.slug === slug);
}
