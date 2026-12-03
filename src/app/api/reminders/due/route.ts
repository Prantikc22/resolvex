import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";

/** How long open tabs and the Mac app leave a due reminder to Web Push first. */
const PUSH_GRACE_MS = 90_000;

/**
 * Polled by the desktop app and open web tabs to show native notifications.
 * Claiming is atomic, so a reminder is shown once even with several clients.
 * People with Web Push turned on get reminders from /api/cron/reminders
 * (including on their phone); pollers only pick up what push couldn't deliver.
 */
export const POST = route(async (_request, ctx) => {
  const now = Date.now();
  const { count } = await ctx.db.from("push_subscriptions").select("id", { count: "exact", head: true }).eq("user_id", ctx.userId);
  const cutoff = new Date(count ? now - PUSH_GRACE_MS : now).toISOString();
  const { data } = await ctx.db
    .from("reminders")
    .update({ status: "delivered", delivered_at: new Date(now).toISOString(), delivery: { channel: ctx.via === "device" ? "desktop" : "web" } })
    .eq("workspace_id", ctx.workspaceId)
    .eq("user_id", ctx.userId)
    .eq("status", "scheduled")
    .lte("remind_at", cutoff)
    .select("id,title,remind_at,source_capture_id,task_id");
  return json({ due: data ?? [] });
});
