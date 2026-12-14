import "server-only";
import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { HttpError } from "@/lib/server/http";

export const WEBHOOK_EVENTS = {
  "task.created": "A task or commitment is added",
  "meeting.summarized": "A meeting or voice note is summarized",
  "decision.captured": "A decision is captured from a meeting",
  "inbox.loop_found": "Inbox Closer finds a reply you owe or are owed",
  "booking.created": "Someone books time on your Booked page",
} as const;
export type WebhookEvent = keyof typeof WEBHOOK_EVENTS;

/** Header: `t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<body>">`. */
export function sign(secret: string, body: string, timestamp = Math.floor(Date.now() / 1000)) {
  const v1 = crypto.createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
  return `t=${timestamp},v1=${v1}`;
}

export function newSecret() {
  return `whsec_${crypto.randomBytes(24).toString("base64url")}`;
}

type Hook = { id: string; url: string; secret: string; failures: number };

export async function deliver(db: SupabaseClient, hook: Hook, event: string, data: unknown) {
  const body = JSON.stringify({ id: crypto.randomUUID(), event, created_at: new Date().toISOString(), data });
  let status = 0;
  let error: string | null = null;
  try {
    const res = await fetch(hook.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": "ResolveX-Webhooks/1.0", "X-ResolveX-Event": event, "X-ResolveX-Signature": sign(hook.secret, body) },
      body,
      signal: AbortSignal.timeout(5000),
      redirect: "error",
    });
    status = res.status;
    if (!res.ok) error = `HTTP ${res.status}`;
  } catch (err) {
    error = (err as Error).message.slice(0, 200);
  }
  const failures = error ? hook.failures + 1 : 0;
  await db
    .from("webhooks")
    .update({ last_status: status || null, last_error: error, last_delivery_at: new Date().toISOString(), failures, ...(failures >= 20 ? { enabled: false } : {}) })
    .eq("id", hook.id);
  return { ok: !error, status, error };
}

/**
 * Sends an event to every enabled webhook of this user that subscribed to it.
 * Never throws: a broken endpoint must not break the product.
 */
export async function emit(db: SupabaseClient, owner: { userId: string; workspaceId: string }, event: WebhookEvent, data: unknown) {
  try {
    const { data: hooks } = await db
      .from("webhooks")
      .select("id,url,secret,failures")
      .eq("user_id", owner.userId)
      .eq("workspace_id", owner.workspaceId)
      .eq("enabled", true)
      .contains("events", [event]);
    if (!hooks?.length) return;
    await Promise.allSettled(hooks.map((h) => deliver(db, h, event, data)));
  } catch (err) {
    console.warn("[webhooks] emit failed", (err as Error).message);
  }
}

/** Rejects URLs that point at private or local networks. */
export function assertPublicUrl(raw: string) {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new HttpError(400, "That isn't a valid URL.", "invalid_url");
  }
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  const privateHost =
    url.protocol !== "https:" ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".internal") ||
    host.endsWith(".local") ||
    /^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host) ||
    host === "::1" ||
    /^f[cd]/.test(host) ||
    /^fe80:/.test(host);
  if (privateHost) throw new HttpError(400, "Use a public https:// URL.", "invalid_url");
  return url.toString();
}

