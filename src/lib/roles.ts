export type Role = {
  slug: string;
  name: string;
  title: string;
  /** Phrase of the title shown in colour. */
  accent: string;
  description: string;
  pains: [string, string][];
  workflows: { say: string; result: string }[];
  keywords: string[];
};

export const roles: Role[] = [
  {
    slug: "founders",
    name: "Founders",
    title: "Every promise you make, kept.",
    accent: "kept.",
    description: "Investor calls, customer calls, hiring calls — ResolveX remembers who you promised what, drafts the follow-ups and lets you write updates by voice.",
    pains: [
      ["Promises scatter across calls", "You told an investor you'd send the deck “by Friday” and a candidate you'd reply “this week”. ResolveX catches both, with the quote."],
      ["Update emails eat evenings", "Dictate the investor update in five minutes; Professional style makes it ready to send."],
      ["Context lives in your head", "Ask “what did we agree with Acme on pricing?” and get the answer with the call it came from."],
    ],
    workflows: [
      { say: "Draft follow-ups for today's investor calls and remind me to send the deck Friday.", result: "Drafts per call, a reminder for Friday 9:00 — ready to approve." },
      { say: "What did customers say about onboarding this month?", result: "A cited summary across every customer call you recorded." },
      { say: "Make this more concise.", result: "Your selected paragraph, rewritten in place." },
    ],
    keywords: ["AI assistant for founders", "founder productivity tool", "AI meeting notes for founders"],
  },
  {
    slug: "consultants",
    name: "Consultants & freelancers",
    title: "Bill for thinking, not for typing.",
    accent: "for thinking,",
    description: "Client calls become notes, decisions and next steps automatically. Proposals and recaps are drafted from what the client actually said.",
    pains: [
      ["Recaps after every call", "ResolveX drafts the recap from the call with decisions and owners, in your voice."],
      ["“What did they ask for again?”", "Ask your memory per client; answers cite the exact meeting."],
      ["Switching between clients", "People & project pages collect every call, decision and commitment per client."],
    ],
    workflows: [
      { say: "Send Priya a recap of today's workshop with the three next steps.", result: "A recap email to Priya, sent from your Gmail after you approve." },
      { say: "What has Northwind asked for that we haven't delivered?", result: "Open commitments for that client, with sources." },
      { say: "Turn these notes into a proposal outline.", result: "A structured draft you can paste into Docs." },
    ],
    keywords: ["AI tool for consultants", "client meeting notes AI", "freelancer productivity AI"],
  },
  {
    slug: "managers",
    name: "Managers",
    title: "Run on decisions, not on memory.",
    accent: "on decisions,",
    description: "1:1s, stand-ups and reviews feed one memory. Know what was decided, who owns what, and send clear follow-ups without the admin.",
    pains: [
      ["1:1 notes go nowhere", "Commitments from each 1:1 become tasks — yours and theirs — linked to the conversation."],
      ["Decisions get re-litigated", "“When did we decide that?” returns the meeting, the quote and the timestamp."],
      ["Status messages take an hour", "Dictate the weekly update; Slack posts go out after you approve them."],
    ],
    workflows: [
      { say: "What did I promise Sam in our last two 1:1s?", result: "Your open commitments to Sam, with dates." },
      { say: "Post a summary of today's planning meeting to #team.", result: "A Slack message drafted from the meeting, posted on approval." },
      { say: "Schedule a follow-up with the design leads next Tuesday at 3.", result: "A calendar invite prepared in your time zone." },
    ],
    keywords: ["AI for managers", "1:1 meeting notes", "team meeting follow up AI"],
  },
  {
    slug: "sales",
    name: "Sales",
    title: "Follow up while the call is still warm.",
    accent: "still warm.",
    description: "Record discovery calls without a bot, get live help during the call, and send the follow-up minutes after — grounded in what the buyer said.",
    pains: [
      ["Bots make buyers guarded", "ResolveX records from your Mac. Nothing joins the call."],
      ["Follow-ups slip to tomorrow", "The recap and next steps are drafted from the call; approve and send."],
      ["“What did they say about budget?”", "Search every call by meaning and jump to the moment."],
    ],
    workflows: [
      { say: "What should I say?", result: "Live suggestions from the transcript so far, during the call." },
      { say: "Draft the follow-up to Dana with pricing and the pilot dates we discussed.", result: "A follow-up email with only what was actually said." },
      { say: "Remind me to check in with Northwind next Thursday morning.", result: "A reminder, created on approval." },
    ],
    keywords: ["AI for sales calls", "sales call notes without bot", "sales follow up email AI"],
  },
  {
    slug: "engineers",
    name: "Engineers",
    title: "Explain the error. Write the ticket. Keep coding.",
    accent: "Keep coding.",
    description: "Ask about what's on your screen, dictate PR descriptions and messages, reshape logs and JSON with Smart Paste, and give Cursor or Claude Code your team context over MCP.",
    pains: [
      ["Context lost between meetings and code", "Your editor's AI can search decisions from design reviews over MCP."],
      ["Writing PR descriptions and updates", "Dictate them; the technical terms you add to your vocabulary are spelled right."],
      ["Wrangling logs and JSON", "Smart Paste pretty-prints JSON, turns tables into Markdown and collapses lines — locally."],
    ],
    workflows: [
      { say: "Explain this error.", result: "An explanation of the selected stack trace, using last week's notes if relevant." },
      { say: "What did we decide about the retry policy?", result: "The design-review decision, cited — also available in Cursor via MCP." },
      { say: "Turn this into a bulleted list.", result: "Your selection, reformatted in place." },
    ],
    keywords: ["AI for software engineers", "MCP memory server", "dictation for developers"],
  },
  {
    slug: "recruiters",
    name: "Recruiters",
    title: "Every candidate remembered. Every reply sent.",
    accent: "remembered.",
    description: "Screening calls become structured notes; candidates get timely, personal follow-ups; you stop retyping the same messages.",
    pains: [
      ["Notes during back-to-back screens", "Record without a bot; get a summary and the candidate's key points after each call."],
      ["Personal replies at scale", "Drafts reference what the candidate actually said — reviewed and sent by you."],
      ["Remembering who wanted what", "Ask “which candidates asked about remote work?” across every call."],
    ],
    workflows: [
      { say: "Summarise today's screens and draft replies to each candidate.", result: "One summary and a personal draft per candidate." },
      { say: "Which candidates mentioned a notice period over a month?", result: "A cited list across your calls." },
      { say: "Remind me to send Alex the take-home on Monday.", result: "A reminder for Monday 9:00." },
    ],
    keywords: ["AI for recruiters", "interview notes AI", "candidate follow up automation"],
  },
];

export function getRole(slug: string) {
  return roles.find((r) => r.slug === slug);
}
