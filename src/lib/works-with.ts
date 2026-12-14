/**
 * The apps ResolveX works with, and what it actually does in each. Shown in
 * the "Works with" column on the homepage and product pages. "live" means it
 * works today; never mark something live that we don't ship.
 */
export type Product = "inbox" | "booked" | "linked" | "core";

export type WorksWith = {
  name: string;
  logo: string;
  what: string;
  status: "live" | "soon";
  products: Product[];
};

export const worksWith: WorksWith[] = [
  { name: "Gmail", logo: "/logos/gmail.svg", what: "Finds replies you owe, drafts them in your voice, sends on approval", status: "live", products: ["inbox", "core"] },
  { name: "Outlook", logo: "/logos/outlook.svg", what: "Same loop-closing for Microsoft 365 and Outlook.com", status: "live", products: ["inbox", "core", "booked"] },
  { name: "Google Calendar", logo: "/logos/googlecalendar.svg", what: "Real free slots for Booked, invites after you approve", status: "live", products: ["booked", "core"] },
  { name: "Zoom", logo: "/logos/zoom.svg", what: "Record any call from your Mac or PC, no bot joins", status: "live", products: ["core"] },
  { name: "Google Meet", logo: "/logos/googlemeet.svg", what: "Record from the Mac or web app, import Meet transcripts", status: "live", products: ["core"] },
  { name: "Microsoft Teams", logo: "/logos/microsoft_teams.svg", what: "Record any Teams call from your computer, no bot", status: "live", products: ["core"] },
  { name: "Webex", logo: "/logos/webex.svg", what: "Record any Webex call from your computer", status: "live", products: ["core"] },
  { name: "Slack", logo: "/logos/slack.svg", what: "Post approved updates to the channel you pick", status: "live", products: ["core"] },
  { name: "Todoist", logo: "/logos/todoist.svg", what: "Turn action items into Todoist tasks", status: "live", products: ["core"] },
  { name: "Claude", logo: "/logos/claude.svg", what: "Ask your meetings and inbox loops from Claude Desktop and Claude Code", status: "live", products: ["linked"] },
  { name: "Cursor", logo: "/logos/cursor.svg", what: "Your decisions and specs, searchable from your editor", status: "live", products: ["linked"] },
  { name: "Zapier", logo: "/logos/zapier.svg", what: "Trigger thousands of apps when a task, decision or open loop appears", status: "live", products: ["linked"] },
  { name: "Make", logo: "/logos/make.svg", what: "Signed webhooks into any Make scenario", status: "live", products: ["linked"] },
  { name: "n8n", logo: "/logos/n8n.svg", what: "Self-hosted automations from the same webhooks", status: "live", products: ["linked"] },
  { name: "Notion", logo: "/logos/notion.svg", what: "Save meeting notes to a page you pick", status: "soon", products: ["core"] },
  { name: "Linear", logo: "/logos/linear.svg", what: "Turn action items into issues", status: "soon", products: ["core"] },
  { name: "HubSpot", logo: "/logos/hubspot.svg", what: "Log approved meeting notes to contacts", status: "soon", products: ["core"] },
];
