import "server-only";
import type { RequestContext } from "@/lib/server/context";
import { isPaid } from "@/lib/inbox-closer/policy";

export type InboxItem = {
  id: string;
  provider: "gmail" | "outlook";
  direction: "you_owe" | "owed_to_you";
  counterpart_name: string | null;
  counterpart_email: string | null;
  subject: string | null;
  quote: string | null;
  reason: string | null;
  due_at: string | null;
  status: string;
  action_id: string | null;
  related_capture_id: string | null;
  related_note: string | null;
  web_link: string | null;
  last_message_at: string | null;
};

/** Open loops, newest first. Without a paid plan there is nothing to list. */
export async function listInbox(ctx: RequestContext, options: { limit?: number } = {}) {
  const paid = isPaid(ctx.plan);
  if (!paid) return { items: [] as InboxItem[], summary: { youOwe: 0, owedToYou: 0, overdue: 0, closedThisMonth: 0 }, connected: [] as string[], lastScan: null, paid };
  const now = new Date().toISOString();
  // Wake snoozed items whose time has come.
  await ctx.db.from("inbox_items").update({ status: "open", snoozed_until: null }).eq("user_id", ctx.userId).eq("status", "snoozed").lte("snoozed_until", now);
  const [{ data }, { data: lastScan }, { data: integrations }, { count: closedThisMonth }] = await Promise.all([
    ctx.db
      .from("inbox_items")
      .select("id,provider,direction,counterpart_name,counterpart_email,subject,quote,reason,due_at,status,action_id,related_capture_id,related_note,web_link,last_message_at")
      .eq("user_id", ctx.userId)
      .eq("workspace_id", ctx.workspaceId)
      .in("status", ["open", "drafted"])
      .order("last_message_at", { ascending: false })
      .limit(options.limit ?? 100),
    ctx.db.from("inbox_scans").select("created_at,threads,found").eq("user_id", ctx.userId).is("error", null).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ctx.db.from("integrations").select("toolkit").eq("workspace_id", ctx.workspaceId).eq("user_id", ctx.userId).eq("status", "active").in("toolkit", ["gmail", "outlook"]),
    ctx.db.from("inbox_items").select("id", { count: "exact", head: true }).eq("user_id", ctx.userId).eq("status", "done").gte("updated_at", new Date(Date.now() - 30 * 86_400_000).toISOString()),
  ]);
  const items = (data ?? []) as InboxItem[];
  return {
    items,
    summary: {
      youOwe: items.filter((i) => i.direction === "you_owe").length,
      owedToYou: items.filter((i) => i.direction === "owed_to_you").length,
      overdue: items.filter((i) => i.due_at && i.due_at < now).length,
      closedThisMonth: closedThisMonth ?? 0,
    },
    connected: (integrations ?? []).map((i) => i.toolkit as string),
    lastScan: lastScan ?? null,
    paid,
  };
}
