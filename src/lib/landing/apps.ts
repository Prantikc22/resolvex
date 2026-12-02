/**
 * "Voice dictation in <app>" pages. Everything here is true of ResolveX on
 * macOS today: dictation pastes at the cursor in any app with a text field.
 * Category copy carries the substance; each app adds its own specifics.
 */
export type AppCategory = "email" | "chat" | "docs" | "ai" | "code" | "projects" | "support" | "social";

export type DictationApp = {
  slug: string;
  name: string;
  logo?: string;
  category: AppCategory;
  writes: string;
  tip: string;
  mode: "Natural" | "Polished" | "Concise" | "Professional";
  smartPaste?: string;
};

export const categories: Record<AppCategory, { label: string; why: string; spoken: string; written: string }> = {
  email: {
    label: "Email",
    why: "Email is where typing costs the most: long replies, careful tone, and the same context retyped from a call you just had. Speaking is roughly three times faster, and Professional style turns a rambling thought into a send-ready reply.",
    spoken: "um so hey Dana thanks for today, so we're moving the launch to friday because design needs one more day, can you confirm the press list by wednesday",
    written: "Hi Dana,\n\nThanks for today. We're moving the launch to Friday so design gets one more day. Could you confirm the press list by Wednesday?",
  },
  chat: {
    label: "Chat",
    why: "Chat messages are short but constant. Talking keeps you in flow between calls, and Natural or Concise style keeps your messages sounding like you, not like a memo.",
    spoken: "yeah so I checked with the team and uh we can ship it tomorrow morning, I'll post the notes after standup",
    written: "Checked with the team — we can ship tomorrow morning. I'll post the notes after standup.",
  },
  docs: {
    label: "Docs & notes",
    why: "First drafts are where most people stall. Saying it out loud gets the shape down fast; Polished style fixes grammar and structure without changing what you meant.",
    spoken: "the goal for Q1 is basically two things, new line, reduce onboarding time to under ten minutes, new line, and get churn below three percent",
    written: "The goal for Q1 is two things:\n- Reduce onboarding time to under ten minutes\n- Get churn below 3%",
  },
  ai: {
    label: "AI assistants",
    why: "Better prompts come from more context, and nobody types three paragraphs of context. Speak the whole situation; ResolveX keeps the detail and removes the filler, so the model gets a clear, complete prompt.",
    spoken: "okay so I need a cold email for a CFO at a logistics company, they care about cost per shipment, keep it under a hundred words and um no buzzwords",
    written: "Write a cold email to a CFO at a logistics company. They care about cost per shipment. Keep it under 100 words, no buzzwords.",
  },
  code: {
    label: "Code & dev tools",
    why: "Explaining intent is slow to type: PR descriptions, commit messages, review comments and prompts for coding agents. Speak it, and add your project's names to your vocabulary so identifiers come out spelled right.",
    spoken: "refactor the auth middleware so the session check happens before the rate limiter and add a test for expired tokens",
    written: "Refactor the auth middleware so the session check happens before the rate limiter, and add a test for expired tokens.",
  },
  projects: {
    label: "Projects & tasks",
    why: "Tickets and task descriptions get written in a hurry and lose the context from the call where they were decided. Dictate them right after the meeting, or let ResolveX draft them from what was actually said.",
    spoken: "bug, the export button times out for workspaces with more than ten thousand rows, happens on chrome and safari, customer is northwind",
    written: "Bug: the export button times out for workspaces with more than 10,000 rows. Happens on Chrome and Safari. Customer: Northwind.",
  },
  support: {
    label: "Support",
    why: "Support replies need to be warm, accurate and fast. Speaking lets you explain properly instead of sending a terse macro, and Professional style keeps the tone right.",
    spoken: "hi Sam sorry about that, the sync was paused because your token expired, if you reconnect under settings integrations it'll catch up within a few minutes",
    written: "Hi Sam, sorry about that. The sync paused because your token expired. If you reconnect under Settings → Integrations, it'll catch up within a few minutes.",
  },
  social: {
    label: "Social & messaging",
    why: "Posts and DMs sound better spoken: you write the way you talk. Dictate, then pick Concise to tighten it before you post.",
    spoken: "big lesson from this quarter, we stopped doing weekly status meetings and replaced them with a two minute voice update, and honestly nobody misses them",
    written: "Big lesson from this quarter: we replaced weekly status meetings with a two-minute voice update. Nobody misses them.",
  },
};

export const dictationApps: DictationApp[] = [
  { slug: "gmail", name: "Gmail", logo: "/logos/gmail.svg", category: "email", mode: "Professional", writes: "replies, follow-ups and intros in Gmail in the browser", tip: "Click into the reply box, hold the shortcut and talk. Say “new paragraph” to break it up. If you just finished a call, ask ResolveX to draft the follow-up from the meeting instead — it lands as a Gmail draft for you to approve." },
  { slug: "outlook", name: "Outlook", logo: "/logos/outlook.svg", category: "email", mode: "Professional", writes: "email replies and meeting follow-ups in Outlook for Mac or Outlook on the web", tip: "Works in both the Mac app and the browser. Connect Outlook to let ResolveX also prepare drafts and calendar invites from your meetings — each one runs only after you approve it." },
  { slug: "slack", name: "Slack", logo: "/logos/slack.svg", category: "chat", mode: "Natural", writes: "messages, thread replies and updates in Slack", tip: "Use Natural or Concise so messages still sound like you. Copying a table from Sheets? Smart Paste turns it into an aligned block that reads properly in Slack.", smartPaste: "Tables become aligned text blocks that survive Slack's formatting." },
  { slug: "microsoft-teams", name: "Microsoft Teams", logo: "/logos/microsoft_teams.svg", category: "chat", mode: "Natural", writes: "chat messages and channel posts in Teams", tip: "Dictate into any Teams chat box. When you're on a Teams call, ResolveX can also record it from your Mac — no bot joins — and turn it into notes and follow-ups." },
  { slug: "whatsapp", name: "WhatsApp", logo: "/logos/apps/whatsapp.svg", category: "social", mode: "Natural", writes: "messages in WhatsApp Desktop and WhatsApp Web", tip: "Long typed WhatsApp messages are the worst on a laptop. Hold the key, say it, and it's typed for you — no voice note your contact has to listen to." },
  { slug: "imessage", name: "Messages (iMessage)", logo: "/logos/apps/imessage.svg", category: "social", mode: "Natural", writes: "texts in the Messages app on your Mac", tip: "Dictated text arrives as text, cleaned of “um”s and with real punctuation — better than built-in dictation for longer messages." },
  { slug: "telegram", name: "Telegram", logo: "/logos/apps/telegram.svg", category: "social", mode: "Natural", writes: "messages in Telegram Desktop", tip: "Works the same as any chat box: click, hold, talk." },
  { slug: "discord", name: "Discord", logo: "/logos/apps/discord.svg", category: "chat", mode: "Natural", writes: "messages in Discord servers and DMs", tip: "Great for long community answers. Add your community's names and jargon to your vocabulary so they're spelled right." },
  { slug: "notion", name: "Notion", logo: "/logos/notion.svg", category: "docs", mode: "Polished", writes: "pages, meeting notes, specs and docs in Notion", tip: "Say “new line” for bullet-style lists. Smart Paste converts copied spreadsheet tables into Markdown tables Notion understands.", smartPaste: "Spreadsheet tables become Markdown tables that Notion renders natively." },
  { slug: "google-docs", name: "Google Docs", logo: "/logos/googledocs.svg", category: "docs", mode: "Polished", writes: "drafts, proposals and long-form documents in Google Docs", tip: "Unlike Docs' own voice typing, ResolveX works in every app, removes filler words, follows “scratch that”, and can polish a paragraph in place when you select it." },
  { slug: "google-sheets", name: "Google Sheets", logo: "/logos/googlesheets.svg", category: "docs", mode: "Concise", writes: "notes, comments and cell text in Google Sheets", tip: "Dictate into a cell or a comment. Going the other way, Smart Paste turns tables you copy out of Sheets into the right format for Slack, Notion or email.", smartPaste: "Copy a range, paste it anywhere as Markdown, CSV or an aligned table." },
  { slug: "microsoft-word", name: "Microsoft Word", category: "docs", mode: "Polished", writes: "reports, letters and long documents in Word for Mac", tip: "Dictate paragraph by paragraph, then select one and ask for “more concise” or “more formal” to rewrite it in place." },
  { slug: "apple-notes", name: "Apple Notes", category: "docs", mode: "Natural", writes: "quick notes, lists and ideas in Apple Notes", tip: "For thoughts you want to find again later, save them as a ResolveX voice note instead — it becomes searchable memory on your Mac, iPhone and the web." },
  { slug: "obsidian", name: "Obsidian", logo: "/logos/apps/obsidian.svg", category: "docs", mode: "Polished", writes: "notes and daily journals in Obsidian", tip: "Dictated text is plain text, so it drops straight into Markdown. Smart Paste can turn copied tables and lists into clean Markdown too." },
  { slug: "confluence", name: "Confluence", logo: "/logos/apps/confluence.svg", category: "docs", mode: "Polished", writes: "specs, runbooks and team pages in Confluence", tip: "Talk through the doc the way you'd explain it to a colleague; Polished style gives it structure." },
  { slug: "chatgpt", name: "ChatGPT", logo: "/logos/openai.svg", category: "ai", mode: "Natural", writes: "long, detailed prompts in ChatGPT", tip: "Speak the full context — who it's for, constraints, examples. You'll get far better answers than from a one-line typed prompt." },
  { slug: "claude", name: "Claude", logo: "/logos/claude.svg", category: "ai", mode: "Natural", writes: "prompts and project instructions in Claude", tip: "Claude can also read your ResolveX memory over MCP, so you can ask it “what did we decide with Acme last week?” and it answers from your own meetings." },
  { slug: "perplexity", name: "Perplexity", logo: "/logos/apps/perplexity.svg", category: "ai", mode: "Natural", writes: "research questions in Perplexity", tip: "Ask the full, specific question out loud instead of keyword fragments." },
  { slug: "gemini", name: "Google Gemini", logo: "/logos/apps/googlegemini.svg", category: "ai", mode: "Natural", writes: "prompts in Gemini", tip: "Same as any AI chat: more context in, better answer out — and speaking is how you give more context without effort." },
  { slug: "cursor", name: "Cursor", logo: "/logos/cursor.svg", category: "code", mode: "Natural", writes: "agent prompts, inline edits and chat in Cursor", tip: "Describe the change like you'd explain it to a teammate. Add function and file names to your vocabulary. Cursor can also query your ResolveX memory over MCP." },
  { slug: "vs-code", name: "VS Code", category: "code", mode: "Natural", writes: "Copilot chat prompts, comments and commit messages in VS Code", tip: "Dictate into the Copilot chat or the commit message box. Keep code itself typed — dictation shines for intent and explanations." },
  { slug: "windsurf", name: "Windsurf", logo: "/logos/apps/windsurf.svg", category: "code", mode: "Natural", writes: "prompts for Windsurf's agent", tip: "Long, precise agent instructions are faster spoken than typed." },
  { slug: "github", name: "GitHub", logo: "/logos/apps/github.svg", category: "code", mode: "Polished", writes: "pull request descriptions, reviews and issues on GitHub", tip: "Talk through what the PR changes and why; Polished turns it into a tidy description." },
  { slug: "warp", name: "Warp", logo: "/logos/apps/warp.svg", category: "code", mode: "Natural", writes: "agent prompts in the Warp terminal", tip: "Describe what you want the terminal agent to do in plain words." },
  { slug: "linear", name: "Linear", logo: "/logos/linear.svg", category: "projects", mode: "Concise", writes: "issues, comments and project updates in Linear", tip: "Dictate the issue right after the call that surfaced it, while the details are fresh." },
  { slug: "jira", name: "Jira", logo: "/logos/apps/jira.svg", category: "projects", mode: "Concise", writes: "tickets, acceptance criteria and comments in Jira", tip: "Say “new line” between acceptance criteria to get a clean list." },
  { slug: "asana", name: "Asana", logo: "/logos/asana.svg", category: "projects", mode: "Concise", writes: "tasks and status updates in Asana", tip: "Dictate the task description with the context from the meeting it came from." },
  { slug: "clickup", name: "ClickUp", logo: "/logos/apps/clickup.svg", category: "projects", mode: "Concise", writes: "tasks, docs and comments in ClickUp", tip: "Works in tasks, docs and comments alike." },
  { slug: "trello", name: "Trello", logo: "/logos/apps/trello.svg", category: "projects", mode: "Concise", writes: "card descriptions and comments in Trello", tip: "Quick card notes without breaking your flow." },
  { slug: "todoist", name: "Todoist", logo: "/logos/todoist.svg", category: "projects", mode: "Concise", writes: "tasks in Todoist", tip: "Or skip typing entirely: say “remind me to send the deck Friday” and ResolveX can create the Todoist task for you after you approve it." },
  { slug: "figma", name: "Figma", logo: "/logos/apps/figma.svg", category: "projects", mode: "Concise", writes: "comments and design feedback in Figma and FigJam", tip: "Spoken feedback is more specific than typed feedback. Concise keeps it scannable." },
  { slug: "zendesk", name: "Zendesk", logo: "/logos/apps/zendesk.svg", category: "support", mode: "Professional", writes: "ticket replies and internal notes in Zendesk", tip: "Explain the fix properly instead of reaching for a macro." },
  { slug: "intercom", name: "Intercom", logo: "/logos/apps/intercom.svg", category: "support", mode: "Professional", writes: "customer replies in the Intercom inbox", tip: "Warm, complete answers at chat speed." },
  { slug: "linkedin", name: "LinkedIn", category: "social", mode: "Polished", writes: "posts, comments and messages on LinkedIn", tip: "Talk through the story, then select it and ask for “more concise” before you post." },
  { slug: "x", name: "X (Twitter)", logo: "/logos/apps/x.svg", category: "social", mode: "Concise", writes: "posts and replies on X", tip: "Concise style keeps it tight and in your own words." },
];

export function getApp(slug: string) {
  return dictationApps.find((a) => a.slug === slug);
}
