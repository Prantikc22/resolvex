import "server-only";
import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { recomputeWorkspacePlan } from "@/lib/billing/plan";
import { checkAppsumoSignature } from "@/lib/appsumo-signature";

/**
 * AppSumo licensing (https://docs.licensing.appsumo.com/).
 *
 * Env (server only, never in the browser or the repository):
 *   APPSUMO_PRIVATE_KEY    verifies webhook signatures and calls the Licensing API
 *   APPSUMO_CLIENT_ID      OAuth client for the redeem flow
 *   APPSUMO_CLIENT_SECRET  OAuth client secret; also signs the pending-license cookie
 */
export const APPSUMO_REDIRECT_PATH = "/api/appsumo/redirect";
export const PENDING_COOKIE = "rx_appsumo";

export type AppsumoEvent = {
  license_key: string;
  prev_license_key?: string | null;
  event: string;
  license_status?: string;
  created_at?: number;
  event_timestamp?: number;
  tier?: number;
  test?: boolean;
};

/** Event rank for ordering ties at the same created_at. Subscription-only events have none. */
const RANK: Record<string, number> = { purchase: 0, activate: 1, upgrade: 1, downgrade: 1, migrate: 1, deactivate: 2 };

export function siteOrigin() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.getresolvex.com").replace(/\/$/, "");
}

/** Checks X-Appsumo-Timestamp (within 5 minutes) and X-Appsumo-Signature over timestamp + raw body. */
export function verifyWebhook(raw: Buffer, timestamp: string | null, signature: string | null, now = Date.now()) {
  const key = process.env.APPSUMO_PRIVATE_KEY?.trim();
  const reason = checkAppsumoSignature(key, raw, timestamp, signature, now);
  // Only the reason and the key's length: never the key, the signature or the body.
  if (reason !== "ok") console.warn("[appsumo] webhook refused:", reason, "key length", key?.length ?? 0);
  return reason === "ok";
}

/**
 * Applies one license event. Returns once the change is saved (or the event was
 * older than what is already applied, which changes nothing). Throws on our own
 * storage errors so the route answers 5xx and AppSumo retries.
 */
export async function applyEvent(admin: SupabaseClient, e: AppsumoEvent) {
  const rank = RANK[e.event];
  if (rank === undefined) return; // renewed / past_due etc.: no tier or status change
  const createdAt = Number(e.created_at ?? e.event_timestamp ?? Date.now());
  // purchase carries AppSumo's status (normally inactive until the buyer activates);
  // activate, upgrade, downgrade and migrate turn the key on; deactivate turns it off.
  const status =
    e.event === "deactivate" ? "inactive" : e.event === "purchase" ? (e.license_status === "active" ? "active" : "inactive") : "active";
  const tier = Math.max(1, Math.round(Number(e.tier) || 1));
  const prev = e.prev_license_key && e.prev_license_key !== e.license_key ? e.prev_license_key : null;

  const { error } = await admin.rpc("appsumo_apply_event", {
    p_license_key: e.license_key,
    p_status: status,
    p_tier: tier,
    p_event: e.event,
    p_created_at: createdAt,
    p_rank: rank,
    p_prev: prev,
    p_test: Boolean(e.test),
  });
  if (error) throw error;

  const workspaces = new Set<string>();
  // Lifetime tier change: the new key replaces the old one on the same account.
  if (prev && (e.event === "upgrade" || e.event === "downgrade" || e.event === "migrate")) {
    const { data: old } = await admin.from("appsumo_licenses").select("workspace_id,user_id,claimed_at").eq("license_key", prev).maybeSingle();
    if (old?.workspace_id) {
      const { error: moveError } = await admin
        .from("appsumo_licenses")
        .update({ workspace_id: old.workspace_id, user_id: old.user_id, claimed_at: old.claimed_at ?? new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq("license_key", e.license_key)
        .is("workspace_id", null);
      if (moveError) throw moveError;
      workspaces.add(old.workspace_id);
    }
    const { error: oldError } = await admin.from("appsumo_licenses").update({ status: "inactive", updated_at: new Date().toISOString() }).eq("license_key", prev);
    if (oldError) throw oldError;
  }

  const { data: row } = await admin.from("appsumo_licenses").select("workspace_id").eq("license_key", e.license_key).maybeSingle();
  if (row?.workspace_id) workspaces.add(row.workspace_id);
  for (const id of workspaces) await recomputeWorkspacePlan(admin, id);
}

/** Exchanges an OAuth code for the buyer's license key. */
export async function licenseFromCode(code: string) {
  const clientId = process.env.APPSUMO_CLIENT_ID;
  const clientSecret = process.env.APPSUMO_CLIENT_SECRET;
  if (!clientId || !clientSecret) throw new Error("AppSumo OAuth is not configured.");
  const tokenRes = await fetch("https://appsumo.com/openid/token/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: `${siteOrigin()}${APPSUMO_REDIRECT_PATH}`,
      grant_type: "authorization_code",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const token = (await tokenRes.json().catch(() => ({}))) as { access_token?: string; error?: string };
  if (!tokenRes.ok || !token.access_token) throw new Error(`token exchange failed (${tokenRes.status})`);
  const licRes = await fetch(`https://appsumo.com/openid/license_key/?access_token=${encodeURIComponent(token.access_token)}`, {
    signal: AbortSignal.timeout(10_000),
  });
  const license = (await licRes.json().catch(() => ({}))) as { license_key?: string; status?: string };
  if (!licRes.ok || !license.license_key) throw new Error(`license fetch failed (${licRes.status})`);
  return { licenseKey: license.license_key, status: license.status ?? "active" };
}

function cookieKey() {
  return process.env.APPSUMO_CLIENT_SECRET || process.env.APPSUMO_PRIVATE_KEY || "";
}

/** A short-lived, signed value naming the license the buyer just authorised. */
export function signPending(licenseKey: string, now = Date.now()) {
  const payload = `${licenseKey}.${now}`;
  const mac = crypto.createHmac("sha256", cookieKey()).update(payload).digest("base64url");
  return `${payload}.${mac}`;
}

export function readPending(value: string | undefined | null, now = Date.now()) {
  if (!value || !cookieKey()) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [licenseKey, issued, mac] = parts;
  const expected = crypto.createHmac("sha256", cookieKey()).update(`${licenseKey}.${issued}`).digest("base64url");
  if (mac.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return null;
  if (!/^\d+$/.test(issued) || now - Number(issued) > 24 * 60 * 60 * 1000) return null;
  return licenseKey;
}

/**
 * Attaches a license to the signed-in user's workspace. A license already
 * claimed by another workspace is never moved.
 */
export async function claimLicense(admin: SupabaseClient, licenseKey: string, userId: string, workspaceId: string) {
  // The webhook usually lands first; if not, create the row so the claim sticks
  // and the activate event fills in the tier when it arrives.
  await admin.from("appsumo_licenses").upsert({ license_key: licenseKey }, { onConflict: "license_key", ignoreDuplicates: true });
  const { data: lic } = await admin.from("appsumo_licenses").select("workspace_id,status,tier").eq("license_key", licenseKey).maybeSingle();
  if (!lic) return { ok: false as const, reason: "missing" };
  if (lic.workspace_id && lic.workspace_id !== workspaceId) return { ok: false as const, reason: "claimed" };
  if (!lic.workspace_id) {
    const { error } = await admin
      .from("appsumo_licenses")
      .update({ workspace_id: workspaceId, user_id: userId, claimed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("license_key", licenseKey)
      .is("workspace_id", null);
    if (error) throw error;
  }
  await recomputeWorkspacePlan(admin, workspaceId);
  return { ok: true as const, status: lic.status as string, tier: lic.tier as number };
}
