import "server-only";
import type { RequestContext } from "@/lib/server/context";
import { INBOX_CLOSER, isPaid } from "@/lib/inbox-closer/policy";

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
  locked?: boolean;
};

/**
 * Open loops, newest first. On the free plan only the first few are shown in
 * full; the rest are counted but their details never leave the server.
 */
export async function listInbox(ctx: RequestContext, options: { limit?: number } = {}) {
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
  const paid = isPaid(ctx.plan);
  const items = ((data ?? []) as InboxItem[]).map((item, index) =>
    paid || index < INBOX_CLOSER.freeVisibleItems
      ? item
      : { ...item, counterpart_name: null, counterpart_email: null, subject: null, quote: null, reason: null, web_link: null, related_note: null, locked: true },
  );
  const nextFreeScan = !paid && lastScan ? new Date(new Date(lastScan.created_at).getTime() + INBOX_CLOSER.freeScanEveryDays * 86_400_000).toISOString() : null;
  return {
    items,
    summary: {
      youOwe: items.filter((i) => i.direction === "you_owe").length,
      owedToYou: items.filter((i) => i.direction === "owed_to_you").length,
      overdue: items.filter((i) => i.due_at && i.due_at < now).length,
      locked: items.filter((i) => i.locked).length,
      closedThisMonth: closedThisMonth ?? 0,
    },
    connected: (integrations ?? []).map((i) => i.toolkit as string),
    lastScan: lastScan ?? null,
    nextFreeScan,
    paid,
  };
}
