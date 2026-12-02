/**
 * Apps users can connect. "actions" lists what ResolveX actually does with an
 * app today; apps with no actions are connectable for context only and are
 * labelled as such — we never advertise an action we don't execute.
 */
export type CatalogApp = {
  slug: string;
  name: string;
  category: "Email" | "Calendar" | "Docs & notes" | "Chat" | "Tasks" | "Storage" | "Meetings" | "CRM";
  status: "available" | "context" | "soon";
  actions: string[];
  scopes: string;
  logo: string;
};

const app = (
  slug: string,
  name: string,
  category: CatalogApp["category"],
  status: CatalogApp["status"],
  actions: string[],
  scopes: string,
): CatalogApp => ({ slug, name, category, status, actions, scopes, logo: `/logos/${slug}.svg` });

export const integrationCatalog: CatalogApp[] = [
  app("gmail", "Gmail", "Email", "available", ["Send approved follow-up emails", "Save drafts to your Gmail"], "Compose and send on your behalf, only after you approve each email."),
  app("googlecalendar", "Google Calendar", "Calendar", "available", ["Create approved events and invites"], "Create events you approve."),
  app("outlook", "Outlook", "Email", "available", ["Send approved follow-up emails", "Create approved Outlook calendar events"], "Send mail and create events on your behalf, only after you approve each one."),
  app("slack", "Slack", "Chat", "available", ["Post approved updates to a channel you name"], "Post messages you approve to channels you choose."),
  app("zoom", "Zoom", "Meetings", "available", ["Import cloud-recording transcripts into memory", "Record any Zoom call from the Mac app — no bot joins"], "Reads recordings and transcripts you choose to import."),
  app("googlemeet", "Google Meet", "Meetings", "available", ["Import Meet transcripts with speaker names", "Record any Meet call from the Mac or web app — no bot joins"], "Reads conference records and transcripts you choose to import."),
  app("microsoft_teams", "Microsoft Teams", "Meetings", "soon", ["Record any Teams call from the Mac app today — no bot joins"], "Planned: import Teams transcripts. Recording from your Mac works now."),
  app("notion", "Notion", "Docs & notes", "soon", [], "Planned: save meeting notes to a page you pick."),
  app("googledocs", "Google Docs", "Docs & notes", "soon", [], "Planned: export summaries and agendas."),
  app("googledrive", "Google Drive", "Storage", "soon", [], "Planned: import documents into memory."),
  app("linear", "Linear", "Tasks", "soon", [], "Planned: turn action items into issues."),
  app("asana", "Asana", "Tasks", "soon", [], "Planned: turn action items into tasks."),
  app("todoist", "Todoist", "Tasks", "available", ["Add approved action items as Todoist tasks"], "Create tasks you approve."),
  app("hubspot", "HubSpot", "CRM", "soon", [], "Planned: log approved meeting notes to contacts."),
];

export function catalogApp(slug: string) {
  return integrationCatalog.find((a) => a.slug === slug);
}
