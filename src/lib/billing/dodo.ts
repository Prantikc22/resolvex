import "server-only";
import DodoPayments from "dodopayments";
import type { Subscription } from "dodopayments/resources/subscriptions";
import type { SupabaseClient } from "@supabase/supabase-js";
import { dodoConfiguration } from "@/lib/billing/provider";
import { workspaceStatus } from "@/lib/billing/dodo-status";
import { HttpError } from "@/lib/server/http";

let instance: DodoPayments | null = null;

export function getDodo() {
  const config = dodoConfiguration();
  if (!config.apiKey)
    throw new HttpError(503, "Payments are not configured yet. Please try again later.", "billing_unconfigured");
  if (!instance) {
    instance = new DodoPayments({
      bearerToken: config.apiKey,
      webhookKey: config.webhookKey ?? null,
      environment: config.environment,
    });
  }
  return instance;
}

export async function lifetimeSeats(admin: SupabaseClient) {
  const cap = Number(process.env.LIFETIME_SEAT_CAP || 500);
  // Seats sold outside online checkout (invoiced directly), so the cap covers every sale.
  const direct = Math.max(0, Number(process.env.LIFETIME_SEATS_SOLD_DIRECT || 0));
  const { count } = await admin.from("purchases").select("id", { count: "exact", head: true }).eq("kind", "lifetime").eq("status", "paid");
  const sold = (count ?? 0) + direct;
  return { cap, sold, remaining: Math.max(0, cap - sold) };
}

/** Records a paid lifetime purchase exactly once and upgrades the workspace. */
export async function grantLifetime(
  admin: SupabaseClient,
  payment: { payment_id: string; total_amount?: number; currency?: string; metadata?: Record<string, string> | null },
) {
  const workspaceId = payment.metadata?.workspace_id;
  if (!workspaceId || payment.metadata?.kind !== "lifetime") return null;
  const { error } = await admin.from("purchases").insert({
    workspace_id: workspaceId,
    user_id: payment.metadata?.user_id ?? null,
    kind: "lifetime",
    provider_payment_id: payment.payment_id,
    amount_minor: payment.total_amount ?? null,
    currency: payment.currency ?? null,
  });
  if (error && error.code !== "23505") throw error;
  await admin.from("workspaces").update({ plan: "lifetime" }).eq("id", workspaceId);
  return workspaceId;
}

/** Statuses that grant Pro. past_due keeps access during the provider's retry window. */
export const PRO_STATUSES = new Set(["active", "trialing", "past_due"]);

/**
 * Upserts the workspace subscription from an authoritative Dodo object and
 * moves the workspace plan accordingly. The workspace comes from checkout
 * metadata, falling back to a customer already linked to a workspace.
 */
export async function syncSubscription(admin: SupabaseClient, subscription: Subscription, event?: { id?: string; type?: string }) {
  let workspaceId =
    typeof subscription.metadata?.workspace_id === "string" ? subscription.metadata.workspace_id : null;
  if (!workspaceId) {
    const { data } = await admin
      .from("subscriptions")
      .select("workspace_id")
      .eq("provider_customer_id", subscription.customer.customer_id)
      .maybeSingle();
    workspaceId = data?.workspace_id ?? null;
  }
  if (!workspaceId) return null;

  const { data: current } = await admin
    .from("subscriptions")
    .select("provider_subscription_id,status")
    .eq("workspace_id", workspaceId)
    .maybeSingle();
  const status = workspaceStatus(subscription);
  // A stale event for an older, ended subscription must not downgrade a live one.
  if (
    current?.provider_subscription_id &&
    current.provider_subscription_id !== subscription.subscription_id &&
    PRO_STATUSES.has(current.status) &&
    !PRO_STATUSES.has(status)
  ) {
    return workspaceId;
  }

  const { error } = await admin.from("subscriptions").upsert(
    {
      workspace_id: workspaceId,
      provider: "dodo",
      provider_customer_id: subscription.customer.customer_id,
      provider_subscription_id: subscription.subscription_id,
      plan: "pro",
      status,
      current_period_start: subscription.previous_billing_date,
      current_period_end: subscription.next_billing_date,
      cancel_at_period_end: Boolean(subscription.cancel_at_next_billing_date),
      metadata: {
        environment: dodoConfiguration().environment,
        product_id: subscription.product_id,
        ...(event?.type ? { last_event: event.type, last_event_id: event.id } : {}),
      },
      updated_at: new Date().toISOString(),
    },
    { onConflict: "workspace_id" },
  );
  if (error) throw error;

  // A founding lifetime purchase is never downgraded by a subscription ending.
  const { count: lifetime } = await admin
    .from("purchases")
    .select("id", { count: "exact", head: true })
    .eq("workspace_id", workspaceId)
    .eq("kind", "lifetime")
    .eq("status", "paid");
  await admin
    .from("workspaces")
    .update({ plan: lifetime ? "lifetime" : PRO_STATUSES.has(status) ? "pro" : "free" })
    .eq("id", workspaceId);
  return workspaceId;
}
