import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendPushToUser } from "@/lib/server/push";

export const maxDuration = 60;

/** Reminders older than this are left for the daily "you may have missed" email. */
const LATE_LIMIT_MS = 30 * 60_000;

/**
 * Runs every minute (Supabase pg_cron → pg_net, see scripts/push-schedule.ts):
 * sends a Web Push for each due reminder of anyone with a push subscription,
 * so Android and browsers get it even with ResolveX closed.
 *
 * Claiming is atomic against /api/reminders/due (open tabs, Mac app), so a
 * reminder is delivered by exactly one channel. If no device accepts the
 * push, the reminder is released for the other channels and the email digest.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = createAdminClient();
  const now = Date.now();
  const report = { due: 0, pushed: 0, released: 0 };

  const { data: due } = await db
    .from("reminders")
    .select("id,user_id")
    .eq("status", "scheduled")
    .lte("remind_at", new Date(now).toISOString())
    .gte("remind_at", new Date(now - LATE_LIMIT_MS).toISOString())
    .order("remind_at")
    .limit(500);
  report.due = due?.length ?? 0;
  if (!due?.length) return NextResponse.json(report);

  const userIds = [...new Set(due.map((r) => r.user_id as string))];
  const { data: subs } = await db.from("push_subscriptions").select("user_id").in("user_id", userIds);
  const withPush = new Set((subs ?? []).map((s) => s.user_id as string));

  await Promise.all(
    due
      .filter((r) => withPush.has(r.user_id))
      .map(async ({ id, user_id }) => {
        const { data: claimed } = await db
          .from("reminders")
          .update({ status: "delivered", delivered_at: new Date().toISOString(), delivery: { channel: "push" } })
          .eq("id", id)
          .eq("status", "scheduled")
          .select("id,title,task_id")
          .maybeSingle();
        if (!claimed) return;
        const { sent } = await sendPushToUser(db, user_id, {
          title: "ResolveX reminder",
          body: claimed.title,
          tag: `reminder-${claimed.id}`,
          reminderId: claimed.id,
          url: "/app/tasks?tab=reminders",
        });
        if (sent > 0) {
          report.pushed += 1;
          await db.from("reminders").update({ delivery: { channel: "push", devices: sent } }).eq("id", id);
        } else {
          report.released += 1;
          await db.from("reminders").update({ status: "scheduled", delivered_at: null, delivery: {} }).eq("id", id).eq("status", "delivered");
        }
      }),
  );
  return NextResponse.json(report);
}

export const POST = GET;
