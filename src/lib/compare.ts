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
    category: "AI dictation and notetaker",
    shortAnswer:
      "Wispr Flow is a polished dictation app that also has a meeting notetaker. ResolveX does both of those jobs too, then handles what comes after: it finds the email replies you owe, drafts them, sets reminders and books the next meeting, always with your approval. It also has on-device transcription and open source code.",
    what: "A voice app that turns speech into clean text wherever your cursor is, with a personal dictionary. Since August 2026 it also has a Notetaker that records meetings without a bot and answers questions about them.",
    strengths: ["Fast, refined dictation in 100+ languages", "Runs on Mac, Windows, Linux, iPhone, iPad and Android", "Notetaker records without a bot", "Team plans with admin and compliance controls"],
    differences: [
      "Inbox Closer reads your Gmail or Outlook and finds the replies and promises you've forgotten.",
      "Follow-through: emails, reminders, tasks and calendar invites are prepared and run once you approve them.",
      "One memory across meetings, voice notes, notes and documents, with answers that cite their source.",
      "On-device speech recognition is available, with unlimited on-device transcription on the free plan.",
      "Open source under AGPL-3.0, so you can run it on your own server.",
    ],
    chooseThem: "you mainly want the most polished dictation, need Linux, or need enterprise compliance.",
    chooseUs: "you want dictation and meeting notes, plus the replies and follow-ups done afterwards.",
    keywords: ["Wispr Flow alternative", "open source Wispr Flow alternative", "ResolveX vs Wispr Flow", "Wispr Flow vs", "AI dictation app comparison"],
  },
  {
    slug: "inbox-zero",
    name: "Inbox Zero",
    category: "AI email assistant",
    shortAnswer:
      "Inbox Zero is an AI email assistant for Gmail and Outlook that sorts, labels, bulk-unsubscribes and drafts replies, and now has its own email app. ResolveX's Inbox Closer also sorts, labels and bulk-unsubscribes, and is built around one job: it finds the replies you owe, the promises you made and the people who went quiet, and drafts the answer. It comes with dictation, bot-free meeting notes and a searchable memory, for $15 a month billed yearly.",
    what: "An AI assistant that organises your Gmail or Outlook, drafts replies, tracks who needs an answer and cleans out newsletters, with an email app of its own.",
    strengths: ["Automatic sorting and labels with rules in plain English", "Bulk unsubscribe, bulk archive and cold-email blocking", "Tracks replies you owe and replies you're waiting for", "Its own email app for web, Mac, Windows and iPhone", "Source code on GitHub, with self-hosting"],
    differences: [
      "Meeting notes without a bot: ResolveX records from your own device. Inbox Zero's notetaker joins the video call and is on its Plus plan.",
      "Drafts can use facts from your recorded calls, voice notes and documents, not only email.",
      "Dictation in any app on Mac and Windows, included in the same plan.",
      "ResolveX Pro is $15 a month billed yearly, with everything included. Inbox Zero has a 7-day trial, then starts at $20 a month billed yearly.",
      "ResolveX is plain AGPL-3.0. Inbox Zero's licence adds limits on commercial use and on organisations with five or more people.",
      "Both sort into labels and unsubscribe in bulk. In ResolveX you approve each group first; Inbox Zero can also run rules on new mail by itself and block cold email.",
    ],
    chooseThem: "you want new mail sorted automatically by your own rules, cold email blocked, or a new email app.",
    chooseUs: "your real problem is forgotten replies and promises, in email and after calls, and you'd like dictation and meeting notes in the same app.",
    keywords: ["Inbox Zero alternative", "ResolveX vs Inbox Zero", "getinboxzero alternative", "bulk unsubscribe app", "open source AI email assistant"],
  },
  {
    slug: "superhuman",
    name: "Superhuman Mail",
    category: "AI email app",
    shortAnswer:
      "Superhuman Mail is a fast email app for Gmail and Outlook accounts, with AI triage, drafts and follow-up reminders. ResolveX's Inbox Closer keeps you in the Gmail or Outlook you already use and shows only the people still waiting on you, with a drafted reply. ResolveX also adds dictation, bot-free meeting notes and a memory you can ask.",
    what: "A keyboard-first email app with split inbox, AI drafts, reminders and team features, plus an Email Assistant that works inside Gmail and Outlook.",
    strengths: ["A very fast email app", "Split Inbox keeps important mail apart", "Follow-up reminders on emails you send", "Shared conversations for teams"],
    differences: [
      "Nothing to switch to: keep Gmail or Outlook as they are.",
      "It finds promises already sitting in your sent mail, without you setting a reminder on each one.",
      "Drafts can use what was said on calls you recorded with ResolveX.",
      "One plan also covers dictation in any app, meeting notes and memory.",
    ],
    chooseThem: "you live in email all day and want the fastest app to get through it.",
    chooseUs: "you like your current email app and just want nobody left waiting.",
    keywords: ["Superhuman alternative", "ResolveX vs Superhuman", "cheaper Superhuman alternative", "AI email follow up"],
  },
  {
    slug: "fyxer",
    name: "Fyxer",
    category: "AI email and meeting assistant",
    shortAnswer:
      "Fyxer sorts your inbox, drafts replies in your tone and takes meeting notes for you and your team. ResolveX covers replies you owe, meeting notes and follow-ups too, and adds dictation in any app, on-device options and open source code, at a lower price for one person.",
    what: "An assistant that labels email, drafts replies, records meetings and keeps a follow-up list, with shared spaces for teams.",
    strengths: ["Inbox sorting and labels", "Drafts in your tone", "Meeting notes with a follow-up list", "Team spaces and shared follow-ups"],
    differences: [
      "ResolveX Pro is $19 a month, or $15 billed yearly. Fyxer Pro is listed at $37 a month billed yearly.",
      "Dictation in any app on Mac and Windows is included.",
      "Meetings are recorded from your own device, with no bot in the call.",
      "The whole app is open source, so you can host it yourself.",
      "ResolveX is built for one person's work, not shared team follow-up boards.",
    ],
    chooseThem: "you want inbox sorting and shared follow-ups across a team.",
    chooseUs: "you work for yourself, or want one personal app for email replies, calls and dictation.",
    keywords: ["Fyxer alternative", "ResolveX vs Fyxer", "cheaper Fyxer alternative", "AI executive assistant email"],
  },
  {
    slug: "shortwave",
    name: "Shortwave",
    category: "AI email app",
    shortAnswer:
      "Shortwave is an email app with a strong AI assistant for searching, summarising and organising mail. ResolveX isn't an email app: Inbox Closer works beside Gmail or Outlook, finds the replies you forgot and drafts them, and shares one memory with your meetings and voice notes.",
    what: "An email app with AI search, AI filters, summaries and drafting that learns how you write.",
    strengths: ["Deep AI search across your email history", "AI filters that act on new mail", "Drafts that learn your writing style", "Connects to other apps"],
    differences: [
      "Works beside your current inbox, including Outlook accounts, with no new email app to learn.",
      "Shows a short list of people waiting, instead of a smarter inbox to read through.",
      "Knows your recorded calls and notes as well as the email thread.",
      "Includes dictation and bot-free meeting notes in the same price.",
    ],
    chooseThem: "you want an AI-first email app and powerful search across years of mail.",
    chooseUs: "you want the forgotten replies found for you, and everything else left alone.",
    keywords: ["Shortwave alternative", "ResolveX vs Shortwave", "AI email app alternative"],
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
