import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { escapeEmailHtml, sendEmail } from "@/lib/email/resend";
import { formatInZone } from "@/lib/text/dates";

export const maxDuration = 300;

/**
 * Scheduled housekeeping (Vercel Cron, once a day):
 *  - emails one digest of reminders that no device delivered
 *  - deletes expired stored audio per the user's retention setting
 *  - expires stale desktop pairing codes and stuck uploads
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = createAdminClient();
  const now = new Date();
  const report = { remindersEmailed: 0, audioPurged: 0, codesExpired: 0, uploadsFailed: 0 };

  // Reminders are delivered on time by the user's devices (iPhone local
  // notifications, the Mac app, open web tabs). Anything none of them picked
  // up is collected into one daily "you may have missed" email per person —
  // never a stream of late individual reminders.
  const { data: due } = await db
    .from("reminders")
    .update({ status: "delivered", delivered_at: now.toISOString(), delivery: { channel: "email_digest" } })
    .eq("status", "scheduled")
    .lte("remind_at", new Date(now.getTime() - 120_000).toISOString())
    .select("id,title,remind_at,timezone,user_id");
  const byUser = new Map<string, NonNullable<typeof due>>();
  for (const r of due ?? []) byUser.set(r.user_id, [...(byUser.get(r.user_id) ?? []), r]);
  for (const [userId, items] of byUser) {
    const { data: profile } = await db.from("profiles").select("email").eq("user_id", userId).maybeSingle();
    if (!profile?.email) continue;
    items.sort((x, y) => x.remind_at.localeCompare(y.remind_at));
    const lines = items.map((r) => `• ${r.title} — ${formatInZone(r.remind_at, r.timezone)}`);
    try {
      const result = await sendEmail({
        to: profile.email,
        subject: items.length === 1 ? `Reminder you may have missed: ${items[0].title}` : `${items.length} reminders you may have missed`,
        text: `These reminders weren't shown on any of your devices:\n\n${lines.join("\n")}\n\nOpen ResolveX: https://www.getresolvex.com/app/tasks?tab=reminders\n\nTip: keep the ResolveX Mac or iPhone app signed in to get reminders right on time.`,
        html: `<p style="font:15px/1.5 -apple-system,sans-serif">These reminders weren't shown on any of your devices:</p><ul style="font:15px/1.6 -apple-system,sans-serif">${items.map((r) => `<li><strong>${escapeEmailHtml(r.title)}</strong> <span style="color:#666">· ${escapeEmailHtml(formatInZone(r.remind_at, r.timezone))}</span></li>`).join("")}</ul><p><a href="https://www.getresolvex.com/app/tasks?tab=reminders">Open ResolveX</a></p><p style="font:13px/1.5 -apple-system,sans-serif;color:#777">Keep the ResolveX Mac or iPhone app signed in to get reminders right on time.</p>`,
        idempotencyKey: `reminder-digest-${userId}-${now.toISOString().slice(0, 10)}`,
      });
      if (result.configured) report.remindersEmailed += items.length;
    } catch (error) {
      console.warn("[cron] reminder digest failed", (error as Error).message);
      await db.from("reminders").update({ delivery: { channel: "email_digest", error: "send_failed" } }).in("id", items.map((r) => r.id));
    }
  }

  const { data: expired } = await db
    .from("captures")
    .select("id,workspace_id")
    .lte("audio_expires_at", now.toISOString())
    .limit(200);
  for (const capture of expired ?? []) {
    const prefix = `${capture.workspace_id}/${capture.id}`;
    const { data: files } = await db.storage.from("captures").list(prefix, { limit: 1000 });
    if (files?.length) await db.storage.from("captures").remove(files.map((f) => `${prefix}/${f.name}`));
    await db.from("captures").update({ audio_expires_at: null, audio_path: null }).eq("id", capture.id);
    report.audioPurged += 1;
  }

  const { count: codes } = await db
    .from("device_link_codes")
    .delete({ count: "exact" })
    .lt("expires_at", new Date(now.getTime() - 3600_000).toISOString());
  report.codesExpired = codes ?? 0;

  // Recordings with no new piece for 6 hours: keep what arrived, mark for review.
  const { data: stuck } = await db
    .from("captures")
    .update({ status: "failed", error: "The recording stopped uploading. Everything received so far is saved — open it to process what was captured." })
    .eq("status", "uploading")
    .lt("updated_at", new Date(now.getTime() - 6 * 3600_000).toISOString())
    .select("id");
  report.uploadsFailed = stuck?.length ?? 0;

  return NextResponse.json(report);
}
