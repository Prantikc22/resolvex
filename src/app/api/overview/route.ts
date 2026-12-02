import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const GET = route(async (_request, ctx) => {
  const ws = ctx.workspaceId;
  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [tasks, suggested, reminders, captures, actions, dictations, devices] = await Promise.all([
    ctx.db.from("tasks").select("id,title,due_at,due_has_time,is_commitment,source_capture_id,priority").eq("workspace_id", ws).eq("status", "open").order("due_at", { ascending: true, nullsFirst: false }).limit(8),
    ctx.db.from("tasks").select("id", { count: "exact", head: true }).eq("workspace_id", ws).eq("status", "suggested"),
    ctx.db.from("reminders").select("id,title,remind_at,timezone").eq("workspace_id", ws).eq("status", "scheduled").order("remind_at").limit(5),
    ctx.db.from("captures").select("id,kind,title,summary,status,occurred_at,duration_seconds").eq("workspace_id", ws).neq("kind", "dictation").order("occurred_at", { ascending: false }).limit(6),
    ctx.db.from("actions").select("id,kind,title,status,plan_id,created_at").eq("workspace_id", ws).in("status", ["proposed", "failed"]).order("created_at", { ascending: false }).limit(6),
    ctx.db.from("captures").select("content").eq("workspace_id", ws).eq("kind", "dictation").gte("occurred_at", weekAgo).limit(500),
    ctx.db.from("devices").select("id", { count: "exact", head: true }).eq("user_id", ctx.userId).is("revoked_at", null),
  ]);
  const words = (dictations.data ?? []).reduce((n, r) => n + (r.content?.trim() ? r.content.trim().split(/\s+/).length : 0), 0);
  return json({
    tasks: tasks.data ?? [],
    suggestedTasks: suggested.count ?? 0,
    reminders: reminders.data ?? [],
    captures: captures.data ?? [],
    pendingActions: actions.data ?? [],
    stats: { wordsDictatedThisWeek: words, minutesSavedEstimate: Math.round(words / 40 - words / 150) },
    desktopConnected: (devices.count ?? 0) > 0,
  });
});
