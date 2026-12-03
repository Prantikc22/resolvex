import "server-only";
import webpush from "web-push";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Web Push (VAPID) for reminders on Android (TWA) and desktop/mobile browsers. */

export function vapidPublicKey() {
  return process.env.VAPID_PUBLIC_KEY ?? null;
}

let configured: boolean | null = null;
function configure() {
  if (configured !== null) return configured;
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  configured = Boolean(pub && priv);
  if (configured) webpush.setVapidDetails(process.env.VAPID_SUBJECT || "https://www.getresolvex.com", pub!, priv!);
  return configured;
}

export type PushPayload = { title: string; body: string; tag?: string; url?: string; reminderId?: string };

type Subscription = { id: string; endpoint: string; p256dh: string; auth: string; failures: number };

/**
 * Sends one notification to every subscription the user has. Subscriptions
 * the push service reports gone (404/410) are deleted; others that keep
 * failing are dropped after five consecutive failures.
 * Returns how many devices accepted the push.
 */
export async function sendPushToUser(db: SupabaseClient, userId: string, payload: PushPayload) {
  if (!configure()) return { sent: 0, configured: false };
  const { data: subs } = await db
    .from("push_subscriptions")
    .select("id,endpoint,p256dh,auth,failures")
    .eq("user_id", userId);
  let sent = 0;
  await Promise.all(
    ((subs ?? []) as Subscription[]).map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload),
          { TTL: 6 * 3600, urgency: "high", topic: payload.tag?.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) || undefined },
        );
        sent += 1;
        await db.from("push_subscriptions").update({ failures: 0, last_success_at: new Date().toISOString() }).eq("id", sub.id);
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410 || sub.failures >= 4) {
          await db.from("push_subscriptions").delete().eq("id", sub.id);
        } else {
          await db.from("push_subscriptions").update({ failures: sub.failures + 1 }).eq("id", sub.id);
        }
        console.warn("[push] send failed", status ?? (error as Error).message);
      }
    }),
  );
  return { sent, configured: true };
}
