import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";

/**
 * Polled by the desktop app and open web tabs to show native notifications.
 * Claiming is atomic, so a reminder is shown once even with several clients.
 */
export const POST = route(async (_request, ctx) => {
  const now = new Date().toISOString();
  const { data } = await ctx.db
    .from("reminders")
    .update({ status: "delivered", delivered_at: now, delivery: { channel: ctx.via === "device" ? "desktop" : "web" } })
    .eq("workspace_id", ctx.workspaceId)
    .eq("user_id", ctx.userId)
    .eq("status", "scheduled")
    .lte("remind_at", now)
    .select("id,title,remind_at,source_capture_id,task_id");
  return json({ due: data ?? [] });
});
