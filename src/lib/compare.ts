/**
 * Comparison pages. Written to be fair: competitors' strengths are stated
 * generously and only at the level their own public sites describe; claims
 * about ResolveX are things it actually does. Reviewed date is shown on page.
 */
export type Competitor = {
  slug: string;
  name: string;
  category: string;
  logo?: string;
  shortAnswer: string;
  what: string;
  strengths: string[];
  differences: string[];
  chooseThem: string;
  chooseUs: string;
  keywords: string[];
};

export const REVIEWED = "December 2026";

export const competitors: Competitor[] = [
  {
    slug: "wispr-flow",
    name: "Wispr Flow",
    category: "AI voice dictation",
    shortAnswer:
      "Wispr Flow is a polished voice-to-text app for typing by voice in any app. ResolveX also does system-wide dictation, and adds what happens after you speak: searchable memory of your meetings, approved follow-up actions, Smart Paste, screen help and an MCP connection for your own AI — with an on-device option.",
    what: "A dictation app that turns speech into clean, formatted text wherever your cursor is, with a personal dictionary and styles. It has also added a meeting notetaker.",
    strengths: ["Fast, refined dictation experience", "Works across desktop and mobile", "Personal dictionary and writing styles", "A focused, easy-to-understand product"],
    differences: [
      "Dictation is one part of ResolveX: the same app remembers meetings and notes and answers with sources.",
      "Follow-through: drafts, reminders and calendar invites are prepared and run once you approve them.",
      "Smart Paste reshapes your clipboard for the app you're pasting into — structural changes run locally.",
      "On-device speech recognition and on-device clean-up are available, so many dictations cost no cloud call.",
      "Your own AI (Claude, Cursor) can search your ResolveX memory over MCP.",
    ],
    chooseThem: "you only want the best possible dictation and nothing else.",
    chooseUs: "you want dictation plus a memory that turns conversations into finished follow-ups, in one subscription.",
    keywords: ["Wispr Flow alternative", "ResolveX vs Wispr Flow", "Wispr Flow vs", "AI dictation app comparison"],
  },
  {
    slug: "otter",
    name: "Otter.ai",
    category: "AI meeting notes",
    shortAnswer:
      "Otter.ai is a long-established meeting transcription and notes service that can join your calls as an assistant. ResolveX records from your own device so no bot joins, then turns the meeting into searchable memory and approved follow-ups — and also gives you dictation in every app.",
    what: "A meeting transcription service with live transcripts, summaries and a meeting assistant that can join calls.",
    strengths: ["Mature transcription and team sharing", "Live transcript during meetings", "Calendar-based automatic joining", "Broad meeting-platform coverage"],
    differences: [
      "No bot joins your call: ResolveX captures audio on your Mac (your mic and the meeting audio as separate channels).",
      "It notices when a Zoom, Meet, Teams or Webex call starts and offers to record — it never records on its own.",
      "Decisions and commitments become memory you can ask about later, with the exact quote and timestamp.",
      "The follow-up email, reminder and calendar invite are prepared for approval, then sent from your own account.",
      "System-wide dictation and Smart Paste are included.",
    ],
    chooseThem: "you need a team-wide transcription service with a bot that attends meetings for you.",
    chooseUs: "you'd rather not have a bot in the room and want meetings to turn into done work, not just transcripts.",
    keywords: ["Otter.ai alternative", "Otter alternative without bot", "ResolveX vs Otter", "AI meeting notes without bot"],
  },
  {
    slug: "granola",
    name: "Granola",
    category: "AI meeting notepad",
    shortAnswer:
      "Granola is a well-loved AI notepad that enhances your own meeting notes using device audio, without a bot. ResolveX shares the no-bot approach and goes further after the meeting: memory you can query across every capture, approved follow-up actions, plus dictation and Smart Paste in every app.",
    what: "An AI notepad for meetings that captures device audio and combines it with the notes you type.",
    strengths: ["No bot joins the call", "Excellent note-taking experience", "Templates for meeting types", "Fast, low-friction setup"],
    differences: [
      "One memory across meetings, voice notes, notes and documents — ask questions and get cited answers.",
      "Action plans: draft, remind and schedule from what was said, with an approval step and honest status.",
      "Dictation into any app and Smart Paste for everyday writing between meetings.",
      "Live help during the call grounded in the transcript so far (“What should I say?”).",
    ],
    chooseThem: "you mainly want beautiful meeting notes alongside your own typing.",
    chooseUs: "you want those notes to feed a memory and a follow-through engine, with voice for everything else.",
    keywords: ["Granola alternative", "ResolveX vs Granola", "AI meeting notes Mac no bot"],
  },
  {
    slug: "cluely",
    name: "Cluely",
    category: "Real-time AI meeting assistant",
    shortAnswer:
      "Cluely is a real-time AI assistant for meetings and your screen that markets itself as undetectable. ResolveX offers live meeting help and screen questions too, but is built to be transparent: recording always requires telling participants, and an optional Private overlay simply keeps ResolveX's own panels off your shared screen. Afterwards, meetings become memory and approved follow-ups.",
    what: "A desktop overlay that listens to meetings and reads your screen to suggest answers in real time.",
    strengths: ["Real-time suggestions during calls", "Screen-aware answers", "Fast overlay interface"],
    differences: [
      "Transparent by design: meeting recording requires confirming participants were informed; nothing captures in the background.",
      "Private overlay is optional and only hides ResolveX's own panels from screen shares — like presenter notes.",
      "After the call: decisions and commitments go into memory with sources; follow-ups are drafted for approval.",
      "Dictation, Smart Paste and an MCP connection for your own AI are included.",
    ],
    chooseThem: "real-time in-call prompts are the only thing you need.",
    chooseUs: "you want in-call help that you can use openly, and a memory that follows through after the call.",
    keywords: ["Cluely alternative", "ResolveX vs Cluely", "AI meeting assistant real time", "AI screen assistant"],
  },
  {
    slug: "twinmind",
    name: "TwinMind",
    category: "AI second brain",
    shortAnswer:
      "TwinMind captures conversations and your day into a second brain and answers with that context. ResolveX is also a memory with sources, and focuses on desktop work: dictation into any app, Smart Paste, screen help and approved actions through your Gmail, Calendar, Outlook and Slack.",
    what: "An AI that transcribes and summarises your conversations and meetings and organises them into a personal knowledge base.",
    strengths: ["Captures across devices, including mobile", "Second-brain organisation of people and projects", "Connects your context to other AI tools"],
    differences: [
      "Desktop-first: hold a key and dictate polished text into any Mac app.",
      "Actions that execute: emails, invites, Slack posts and tasks run through your accounts after approval.",
      "Smart Paste reshapes the clipboard for the target app, locally.",
      "AI-inferred memories stay “suggested” until you confirm them, and answers flag unconfirmed items.",
    ],
    chooseThem: "you want always-on capture of your whole day, especially on mobile.",
    chooseUs: "you want deliberate capture plus a tool that writes and follows through at your desk.",
    keywords: ["TwinMind alternative", "ResolveX vs TwinMind", "AI second brain app"],
  },
  {
    slug: "fireflies",
    name: "Fireflies.ai",
    category: "AI meeting notetaker",
    shortAnswer:
      "Fireflies.ai is a meeting notetaker that joins calls to record, transcribe and sync notes into business tools. ResolveX records from your own device without a bot and is a personal work assistant: memory you can ask, approved follow-ups, dictation and Smart Paste.",
    what: "A meeting bot that records, transcribes and summarises calls, with integrations into CRMs and collaboration tools.",
    strengths: ["Team workspaces and sharing", "Many CRM and tool integrations", "Search across recorded calls", "Automatic attendance via calendar"],
    differences: [
      "No bot: recording happens on your device, with an on-screen indicator.",
      "Personal follow-through: drafts and reminders come from your own memory, executed after approval.",
      "Dictation and Smart Paste for the writing you do between calls.",
    ],
    chooseThem: "you need an organisation-wide call recorder synced to a CRM.",
    chooseUs: "you want a personal assistant that remembers your calls and helps you act on them.",
    keywords: ["Fireflies alternative", "ResolveX vs Fireflies", "meeting notes without a bot"],
  },
  {
    slug: "superwhisper",
    name: "Superwhisper",
    category: "Mac dictation",
    shortAnswer:
      "Superwhisper is a Mac dictation app known for local Whisper models and custom modes. ResolveX also offers on-device Whisper and AI clean-up, and adds meeting memory with sources, approved actions, Smart Paste and screen help in one app.",
    what: "A voice-to-text app for Mac with local and cloud models and customisable modes.",
    strengths: ["Strong on-device transcription options", "Highly customisable modes", "Privacy-friendly local processing"],
    differences: [
      "Meetings and notes become a searchable memory with citations.",
      "Spoken requests become plans: drafts, reminders, calendar events — executed after approval.",
      "Smart Paste and screen help share the same context.",
    ],
    chooseThem: "you want a highly configurable dictation tool and nothing else.",
    chooseUs: "you want private dictation plus memory and follow-through.",
    keywords: ["Superwhisper alternative", "ResolveX vs Superwhisper", "local dictation Mac"],
  },
  {
    slug: "apple-dictation",
    name: "Apple Dictation",
    category: "Built-in dictation",
    shortAnswer:
      "Apple Dictation is free and built into macOS. ResolveX adds what it lacks for work: filler-word removal, spoken corrections like “scratch that”, writing styles, personal vocabulary, voice editing of selected text — plus meeting memory and approved follow-ups.",
    what: "The speech-to-text built into macOS and iOS.",
    strengths: ["Free and built in", "On-device for many languages", "No setup"],
    differences: [
      "Cleans up fillers and false starts, and applies “scratch that” corrections.",
      "Natural, polished, concise or professional output — and voice commands like “make this shorter”.",
      "Personal vocabulary for names and jargon.",
      "Everything else: memory, meetings, actions, Smart Paste.",
    ],
    chooseThem: "you dictate occasionally and don't need clean-up.",
    chooseUs: "you dictate every day and want text that's ready to send.",
    keywords: ["Apple Dictation alternative", "better dictation for Mac", "Mac voice typing app"],
  },
  {
    slug: "copypasta",
    name: "CopyPasta",
    category: "AI clipboard",
    shortAnswer:
      "CopyPasta is a Mac clipboard manager that reshapes what you copied for the app you're in. ResolveX includes the same idea as Smart Paste — structural changes locally, language changes or spoken instructions via AI — inside a broader assistant with dictation, memory and actions.",
    what: "A redesigned clipboard manager with context-aware transformations and voice instructions.",
    strengths: ["Focused clipboard experience", "App-aware suggestions", "Clipboard history"],
    differences: [
      "Smart Paste is part of one assistant that also dictates, remembers and follows up.",
      "Table, list, CSV, JSON and case transforms run on your Mac and never count toward limits.",
    ],
    chooseThem: "you want a dedicated clipboard manager.",
    chooseUs: "you want smart pasting as one habit of a complete work assistant.",
    keywords: ["CopyPasta alternative", "smart paste Mac", "AI clipboard manager"],
  },
  {
    slug: "tldv",
    name: "tl;dv",
    category: "AI meeting recorder",
    shortAnswer:
      "tl;dv records and transcribes Zoom, Google Meet and Teams calls and turns them into notes and highlights, mainly through a recorder that joins the meeting. ResolveX records from your own Mac with no bot, then adds memory you can ask, live in-call help, dictation and approved follow-ups.",
    what: "A meeting recorder and notetaker for video calls, with AI notes, clips and integrations for sales and team workflows.",
    strengths: ["Generous free tier for recording", "Clips and highlights from recordings", "Many CRM and workspace integrations", "Multi-language transcription"],
    differences: [
      "No bot joins: recording happens on your device, so calls look exactly as they would without it.",
      "During the call, ResolveX can suggest answers from your own past meetings.",
      "Dictation and Smart Paste cover the writing you do between calls.",
      "Follow-ups are drafted from what was said and run only after you approve.",
    ],
    chooseThem: "you want shareable recordings and clips for a team, and a bot is fine.",
    chooseUs: "you want bot-free notes plus a personal assistant that acts on them.",
    keywords: ["tl;dv alternative", "tldv alternative", "ResolveX vs tl;dv", "meeting recorder without bot"],
  },
  {
    slug: "fathom",
    name: "Fathom",
    category: "AI meeting notetaker",
    shortAnswer:
      "Fathom is an AI notetaker that records Zoom, Meet and Teams calls and writes summaries and action items, with a well-known free plan. ResolveX records from your own Mac without a bot and keeps every call in one memory alongside dictation, live help and approved follow-ups.",
    what: "An AI meeting assistant that records, transcribes and summarises video calls, with CRM sync on paid plans.",
    strengths: ["Strong free plan", "Fast summaries right after calls", "CRM sync for sales teams", "Simple to set up"],
    differences: [
      "Records from your device instead of joining as a participant.",
      "Ask questions across all your meetings and notes, with sources.",
      "Live suggestions during calls, plus dictation in every Mac app.",
      "Follow-up emails, invites and tasks executed through your own accounts after approval.",
    ],
    chooseThem: "you want a free, focused call notetaker and a visible recorder is fine.",
    chooseUs: "you want one assistant for meetings, writing and follow-through.",
    keywords: ["Fathom alternative", "ResolveX vs Fathom", "free AI notetaker alternative"],
  },
  {
    slug: "read-ai",
    name: "Read AI",
    category: "AI meeting assistant",
    shortAnswer:
      "Read AI summarises meetings and adds engagement and sentiment analytics, and can also summarise email and messages. ResolveX focuses on your own work: bot-free meeting notes, a memory you can ask, live in-call help, dictation and approved follow-ups.",
    what: "An AI assistant for meeting summaries, recordings and meeting analytics, with search across connected work apps.",
    strengths: ["Meeting analytics and coaching metrics", "Summaries across meetings, email and chat", "Broad platform support"],
    differences: [
      "No bot; recording happens on your Mac or iPhone.",
      "No speaker scoring or engagement tracking — it's a personal tool, not a measurement tool.",
      "Dictation, Smart Paste and approved actions are built in.",
    ],
    chooseThem: "you want meeting analytics and coaching data.",
    chooseUs: "you want a private assistant that remembers and gets things done.",
    keywords: ["Read AI alternative", "ResolveX vs Read AI", "AI meeting assistant without analytics"],
  },
  {
    slug: "notta",
    name: "Notta",
    category: "AI transcription",
    shortAnswer:
      "Notta transcribes meetings and audio files in many languages and produces AI summaries. ResolveX transcribes too, in 50+ languages, but is built around what happens next: memory with sources, live in-call help, dictation into any app and approved follow-ups.",
    what: "A transcription and meeting-notes service for live meetings and uploaded audio and video, with translation and summaries.",
    strengths: ["Many languages and translation", "Uploads of audio and video files", "Web, mobile and browser extension"],
    differences: [
      "Bot-free recording on Mac and iPhone.",
      "System-wide dictation with writing styles, not just transcription.",
      "Follow-ups drafted from your meetings and run after approval.",
    ],
    chooseThem: "you mainly transcribe files and need translation.",
    chooseUs: "you want your conversations turned into memory and finished work.",
    keywords: ["Notta alternative", "ResolveX vs Notta", "AI transcription alternative"],
  },
  {
    slug: "dragon",
    name: "Dragon",
    category: "Dictation software",
    shortAnswer:
      "Dragon (by Nuance, now Microsoft) is long-established dictation software with deep voice commands, mainly on Windows; the Mac version was discontinued. ResolveX is a modern AI dictation app for Mac that cleans up speech automatically, and adds meeting memory and follow-ups.",
    what: "Professional speech recognition software with custom vocabularies and voice control, including medical and legal editions.",
    strengths: ["Mature voice command and control", "Specialist medical and legal vocabularies", "Long track record in enterprises"],
    differences: [
      "Runs on Mac today, with on-device or cloud recognition.",
      "AI clean-up: filler words removed and text polished without dictating punctuation.",
      "Meeting notes, memory and approved follow-ups in the same app.",
    ],
    chooseThem: "you need full hands-free computer control or a specialist medical/legal edition on Windows.",
    chooseUs: "you're on a Mac and want fast, clean dictation plus a memory of your work.",
    keywords: ["Dragon alternative for Mac", "Dragon NaturallySpeaking alternative", "Dragon dictation Mac replacement"],
  },
  {
    slug: "macwhisper",
    name: "MacWhisper",
    category: "Mac transcription",
    shortAnswer:
      "MacWhisper is a Mac app for transcribing audio and video files on-device with Whisper, and it has added dictation. ResolveX also runs Whisper on your Mac, and adds meeting recording, a memory you can ask, live in-call help and approved follow-ups.",
    what: "A native Mac app for private, on-device transcription of files and recordings using Whisper models.",
    strengths: ["Excellent private file transcription", "One-time purchase option", "Export formats like SRT"],
    differences: [
      "Meetings become memory you can query, with sources.",
      "System-wide dictation with writing styles and Smart Paste.",
      "Follow-ups and reminders executed after you approve them.",
    ],
    chooseThem: "you mainly transcribe files and want everything local.",
    chooseUs: "you want transcription to turn into memory and action.",
    keywords: ["MacWhisper alternative", "ResolveX vs MacWhisper", "Whisper app for Mac"],
  },
  {
    slug: "willow",
    name: "Willow",
    category: "AI voice dictation",
    shortAnswer:
      "Willow is an AI dictation app that turns speech into polished text in any app. ResolveX does the same, and adds meeting notes without a bot, a memory you can ask, live in-call help and approved follow-ups — in one subscription.",
    what: "A voice-to-text app for writing in any app, with AI formatting and personal style.",
    strengths: ["Fast, accurate dictation", "Works across many apps", "Many supported languages"],
    differences: [
      "Meeting recording and notes in the same app — no bot.",
      "Ask your memory questions and get answers with sources.",
      "Follow-ups and Smart Paste built in.",
    ],
    chooseThem: "you only want dictation.",
    chooseUs: "you want dictation plus memory and follow-through.",
    keywords: ["Willow alternative", "Willow Voice alternative", "ResolveX vs Willow"],
  },
  {
    slug: "avoma",
    name: "Avoma",
    category: "Meeting assistant for revenue teams",
    shortAnswer:
      "Avoma is an AI meeting assistant and conversation-intelligence platform for sales and customer-success teams, with recording, notes, coaching and CRM sync. ResolveX is a personal work assistant: bot-free notes, a memory you can ask, live in-call help, dictation in every app and approved follow-ups.",
    what: "Meeting recording, AI notes, conversation intelligence, coaching and revenue analytics for go-to-market teams.",
    strengths: ["Deep CRM sync and deal workflows", "Coaching and conversation analytics", "Team-wide call library"],
    differences: [
      "Records from your own device — no bot joins the call.",
      "Built for the individual: your memory, your follow-ups, your writing.",
      "Dictation and Smart Paste for everything you write between calls.",
    ],
    chooseThem: "you run a sales team and need call analytics and coaching.",
    chooseUs: "you want a personal assistant that remembers your calls and gets the follow-ups done.",
    keywords: ["Avoma alternative", "ResolveX vs Avoma", "AI meeting assistant for sales without a bot"],
  },
  {
    slug: "fellow",
    name: "Fellow",
    category: "Meeting management",
    shortAnswer:
      "Fellow helps teams run meetings — agendas, notes, action items and an AI notetaker. ResolveX focuses on what you personally say and promise: bot-free recording, a cited memory across all your calls and notes, live in-call help, dictation and approved follow-ups.",
    what: "Collaborative meeting agendas, notes and action items, with AI meeting summaries and recordings.",
    strengths: ["Shared agendas and meeting templates", "Team meeting hygiene features", "Calendar-first workflow"],
    differences: [
      "Captures any conversation — calls, in-person meetings, voice notes — into one memory.",
      "Answers questions across everything with sources.",
      "Writes and runs your follow-ups after you approve them.",
    ],
    chooseThem: "you want to standardise how your team runs meetings.",
    chooseUs: "you want your own second brain that remembers and follows through.",
    keywords: ["Fellow alternative", "Fellow.app alternative", "ResolveX vs Fellow"],
  },
  {
    slug: "jamie",
    name: "Jamie",
    category: "Bot-free AI meeting notes",
    shortAnswer:
      "Jamie is a bot-free AI notetaker that records meetings from your computer and writes summaries. ResolveX is also bot-free, and adds a memory you can ask across every meeting and note, live in-call help, system-wide dictation, Smart Paste and approved follow-ups.",
    what: "A desktop AI meeting assistant that captures meetings without joining as a bot and produces notes and action items.",
    strengths: ["Bot-free recording", "Privacy-focused positioning", "Works across meeting platforms"],
    differences: [
      "Ask across all meetings and notes, with cited answers.",
      "Suggested answers during the call from your own memory.",
      "Dictation in every app, plus follow-ups executed after approval.",
    ],
    chooseThem: "you only need bot-free meeting summaries.",
    chooseUs: "you want bot-free notes plus memory, dictation and follow-through in one app.",
    keywords: ["Jamie alternative", "Jamie AI alternative", "bot-free notetaker comparison"],
  },
  {
    slug: "krisp",
    name: "Krisp",
    category: "Noise cancellation & AI notes",
    shortAnswer:
      "Krisp is best known for AI noise cancellation and also offers bot-free meeting transcription and notes. ResolveX doesn't do noise cancellation; it focuses on memory, live in-call help, dictation in every app and follow-ups you approve.",
    what: "Noise and echo cancellation for calls, with meeting transcription, notes and an AI assistant.",
    strengths: ["Excellent noise cancellation", "Bot-free transcription", "Works with any calling app"],
    differences: [
      "A cited memory across meetings, notes and voice notes.",
      "System-wide dictation with writing styles and Smart Paste.",
      "Follow-up emails, reminders and tasks run after approval.",
    ],
    chooseThem: "your main problem is background noise on calls.",
    chooseUs: "your main problem is remembering and following through on what was said.",
    keywords: ["Krisp alternative", "Krisp AI notes alternative", "ResolveX vs Krisp"],
  },
  {
    slug: "plaud",
    name: "Plaud",
    category: "AI voice recorder (hardware)",
    shortAnswer:
      "Plaud makes pocket AI voice recorders that capture conversations and summarise them in its app. ResolveX needs no extra device: record on your iPhone, Mac or the web, then ask your memory, get live help during calls, dictate anywhere and approve follow-ups.",
    what: "A wearable / pocket recorder with an app for transcription and AI summaries.",
    strengths: ["Dedicated hardware for in-person recording", "Records phone calls on supported devices", "Long battery life"],
    differences: [
      "No device to buy or carry — uses the phone and computer you have.",
      "Memory, dictation and follow-ups are part of the same product.",
      "Works inside your calls on the Mac, with no bot.",
    ],
    chooseThem: "you want a dedicated recorder for in-person conversations all day.",
    chooseUs: "you want your existing devices to remember and act on your work conversations.",
    keywords: ["Plaud alternative", "Plaud Note alternative", "AI voice recorder app alternative"],
  },
  {
    slug: "zoom-ai-companion",
    name: "Zoom AI Companion",
    category: "Built-in meeting AI",
    shortAnswer:
      "Zoom AI Companion summarises Zoom meetings inside Zoom on eligible plans. ResolveX works across Zoom, Google Meet, Teams and in-person meetings, keeps everything in one memory you can ask, helps during calls, and turns conversations into approved follow-ups.",
    what: "Zoom's built-in assistant for meeting summaries, next steps and questions about Zoom content.",
    strengths: ["No extra install for Zoom users", "Native to Zoom meetings", "Included with eligible Zoom plans"],
    differences: [
      "Not tied to one platform — Zoom, Meet, Teams and in-person, in one memory.",
      "Dictation in every app and Smart Paste.",
      "Follow-ups through your own Gmail, Outlook, Calendar or Slack, after approval.",
    ],
    chooseThem: "all your meetings are on Zoom and summaries are enough.",
    chooseUs: "your work spans platforms and you want one memory that acts.",
    keywords: ["Zoom AI Companion alternative", "Zoom meeting summary alternative", "ResolveX vs Zoom AI Companion"],
  },
];

export function getCompetitor(slug: string) {
  return competitors.find((c) => c.slug === slug);
}
