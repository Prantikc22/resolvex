import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { listInbox } from "@/lib/inbox-closer/list";

export const GET = route(async (_request, ctx) => {
  const ws = ctx.workspaceId;
  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [tasks, suggested, reminders, captures, actions, dictations, devices, inbox, booking, upcoming] = await Promise.all([
    ctx.db.from("tasks").select("id,title,due_at,due_has_time,is_commitment,source_capture_id,priority").eq("workspace_id", ws).eq("status", "open").order("due_at", { ascending: true, nullsFirst: false }).limit(8),
    ctx.db.from("tasks").select("id", { count: "exact", head: true }).eq("workspace_id", ws).eq("status", "suggested"),
    ctx.db.from("reminders").select("id,title,remind_at,timezone").eq("workspace_id", ws).eq("status", "scheduled").order("remind_at").limit(5),
    ctx.db.from("captures").select("id,kind,title,summary,status,occurred_at,duration_seconds").eq("workspace_id", ws).neq("kind", "dictation").order("occurred_at", { ascending: false }).limit(6),
    ctx.db.from("actions").select("id,kind,title,status,plan_id,created_at").eq("workspace_id", ws).in("status", ["proposed", "failed"]).neq("kind", "reply_email").order("created_at", { ascending: false }).limit(6),
    ctx.db.from("captures").select("content").eq("workspace_id", ws).eq("kind", "dictation").gte("occurred_at", weekAgo).limit(500),
    ctx.db.from("devices").select("id", { count: "exact", head: true }).eq("user_id", ctx.userId).is("revoked_at", null),
    listInbox(ctx, { limit: 60 }).catch(() => null),
    ctx.db.from("booking_pages").select("handle,enabled").eq("user_id", ctx.userId).maybeSingle(),
    ctx.db.from("bookings").select("id", { count: "exact", head: true }).eq("owner_id", ctx.userId).eq("status", "confirmed").gte("start_at", new Date().toISOString()),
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
    inboxCloser: inbox
      ? {
          connected: inbox.connected.length > 0,
          youOwe: inbox.summary.youOwe,
          owedToYou: inbox.summary.owedToYou,
          overdue: inbox.summary.overdue,
          locked: inbox.summary.locked,
          top: inbox.items.filter((i) => !i.locked).slice(0, 3).map((i) => ({ id: i.id, direction: i.direction, name: i.counterpart_name ?? i.counterpart_email, reason: i.reason, subject: i.subject, due_at: i.due_at, last_message_at: i.last_message_at, status: i.status })),
        }
      : null,
    booked: booking.data?.enabled ? { url: `https://www.getresolvex.com/book/${booking.data.handle}`, upcoming: upcoming.count ?? 0 } : null,
  });
});
