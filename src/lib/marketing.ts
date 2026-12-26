/** The homepage's short list. The long one below feeds the AI summary files. */
export const homeFaqs = [
  { q: "What is ResolveX, in one sentence?", a: "An app that types what you say, remembers your meetings, and finds the emails you still need to answer." },
  { q: "Does a bot join my meetings?", a: "No. ResolveX records from your own device, in Zoom, Google Meet, Teams or in person. You start it yourself, and it reminds you to tell the other people." },
  { q: "Will it send emails without asking me?", a: "Never. It writes the draft. You read it, change it if you like, and press Send." },
  { q: "What do I get for free?", a: "Dictation, meeting notes, searchable memory and a booking page, with monthly limits. No card needed. Pro raises the limits and adds Inbox Closer, which checks your inbox every day." },
  { q: "Which devices does it work on?", a: "Mac, Windows, iPhone, Android and the web, all with one account and one memory. Dictation into any app is on Mac and Windows." },
  { q: "Is my data private?", a: "Your data is encrypted, never used by us to train AI, and you can export or delete it at any time. Some AI features use cloud providers. Dictation can also run fully on your own computer." },
  { q: "Does it replace Wispr Flow, Granola or Inbox Zero?", a: "For many people, yes: it covers dictation, meeting notes and forgotten replies in one app. If you need just one of those at its most advanced, our comparison pages say honestly when the other tool is the better pick." },
  { q: "Does it work in my language?", a: "Dictation and meeting notes work in more than 50 languages, and the language is detected for you." },
];

export const faqs = [
  {
    q: "What does ResolveX actually do?",
    a: "ResolveX is an AI second brain for work. Several things work together: you hold a shortcut and talk, and polished text appears in whatever app you're using; meetings and notes you capture become searchable memory with sources; you can ask about what's on your screen when you choose to share it; Inbox Closer finds the email replies you owe; and ResolveX turns all of that into drafts, reminders, tasks and calendar events that run only after you approve them.",
  },
  {
    q: "Which apps does dictation work in?",
    a: "On Mac and Windows, any app with a text field where you can paste: Mail, Gmail and Outlook in the browser, Slack, Notion, Google Docs, Linear, VS Code, ChatGPT and so on. ResolveX inserts text at your cursor using the system clipboard and a paste keystroke, then restores what was on your clipboard. On a Mac it needs the Accessibility permission to do that.",
  },
  {
    q: "Does ResolveX work with Zoom, Google Meet and Microsoft Teams?",
    a: "Yes. The Mac app records any Zoom, Meet, Teams, Webex or Slack-huddle call from your own device — your microphone and the meeting audio as separate channels — so no bot joins. It notices when a call starts and offers to record. You can also connect Zoom or Google Meet and import transcripts the platform already made. Teams transcript import is planned; recording Teams calls works today.",
  },
  {
    q: "Can I hide ResolveX from people when I share my screen?",
    a: "Yes, optionally. Turn on Private overlay in the Mac app and ResolveX's own panels (the dictation pill, Ask and Smart Paste) are excluded from screen sharing and recordings in most apps — like presenter notes. It never hides recording from you, and meeting recording still requires confirming that participants were told. It isn't for interviews or exams, which our acceptable-use policy forbids.",
  },
  {
    q: "Can Claude, ChatGPT or Cursor use my ResolveX memory?",
    a: "Yes, through MCP. Create a personal token in Settings → Devices and add ResolveX to Claude Code, Claude Desktop, Cursor or VS Code. Your AI can then search your meetings and notes, list your tasks and add reminders. You can revoke the token at any time.",
  },
  {
    q: "Does it record my meetings automatically?",
    a: "No. ResolveX never records in the background. You start a recording on purpose, a red indicator shows while it's running, and you stop it with one click. You're responsible for telling other participants and getting their consent where the law requires it — ResolveX asks you to confirm this before every meeting recording.",
  },
  {
    q: "What runs on my Mac and what goes to the cloud?",
    a: "On-device: filler-word removal, spoken punctuation, “scratch that” corrections, your personal vocabulary, date parsing, Smart Paste structural transforms (tables, lists, JSON, case) and, if you choose it, speech recognition with an on-device Whisper model. Cloud: speech recognition when you pick cloud mode (faster on older machines), polished/professional rewriting, meeting summaries, memory answers, screen questions and approved actions. Cloud AI is processed by third-party model providers through OpenRouter; your data isn't used to train models by ResolveX.",
  },
  {
    q: "Will it work on an older or low-powered computer?",
    a: "Yes. On-device speech recognition is optional. On machines where it would be slow, ResolveX uses cloud recognition instead, so dictation stays fast. Everything else on-device is lightweight text processing.",
  },
  {
    q: "Can it send emails for me?",
    a: "Only after you approve each one, through your own Gmail or Outlook account that you connect. A draft that ResolveX prepares is labelled as a draft — it's not sent until you press approve, and if sending fails you'll see that, not a fake success.",
  },
  {
    q: "How accurate are speaker labels?",
    a: "On the Mac app, your microphone and the meeting's system audio are recorded separately, so “You” versus “Others” is reliable. Within the other participants, ResolveX labels distinct voices (Voice A, Voice B) only when it's confident and never guesses names.",
  },
  {
    q: "What happens when I hit the free limits?",
    a: "On-device features keep working. Cloud features pause until next month or until you upgrade to Pro. We show your usage in the app at all times, so nothing stops by surprise.",
  },
  {
    q: "Can I export or delete my data?",
    a: "Yes. You can delete any recording, transcript, memory or task individually, export everything as JSON, choose whether audio is kept at all, and delete your account — which removes your personal workspace and its data.",
  },
  {
    q: "Is there a Windows, iPhone or Android app?",
    a: "ResolveX has apps for Mac and Windows (.exe) plus the web app, all sharing one memory. The Mac and Windows apps add dictation in any app (hold a key, talk, and text is pasted at your cursor), Smart Paste and bot-free meeting recording. The iPhone app (App Store) and Android app (Google Play) record meetings and voice notes, answer from your memory and handle follow-ups on the go.",
  },
  {
    q: "Does it work in languages other than English?",
    a: "Yes. Dictation and meeting transcription work in 50+ languages, and ResolveX detects the language automatically (or you can pin one in the Mac app's settings). Meeting notes and answers come back in the language you spoke. On-device clean-up of filler words is tuned for English first; other languages are cleaned up by the cloud rewrite.",
  },
];
