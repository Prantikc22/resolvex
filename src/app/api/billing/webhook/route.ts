import { NextResponse } from "next/server";
import type { Subscription } from "dodopayments/resources/subscriptions";
import { createAdminClient } from "@/lib/supabase/admin";
import { getDodo, grantLifetime, syncSubscription } from "@/lib/billing/dodo";
import { dodoConfiguration } from "@/lib/billing/provider";

/** Verified Dodo Payments webhooks (Standard Webhooks signature). Idempotent. */
export async function POST(request: Request) {
  const rawBody = await request.text();
  const webhookId = request.headers.get("webhook-id") ?? "";
  const key = dodoConfiguration().webhookKey;
  if (!key || !webhookId) return NextResponse.json({ error: "Webhook not configured." }, { status: 400 });

  let event: ReturnType<ReturnType<typeof getDodo>["webhooks"]["unwrap"]>;
  try {
    event = getDodo().webhooks.unwrap(rawBody, {
      headers: {
        "webhook-id": webhookId,
        "webhook-signature": request.headers.get("webhook-signature") ?? "",
        "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
      },
      key,
    });
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  const admin = createAdminClient();
  const { error: ledgerError } = await admin
    .from("billing_events")
    .insert({ event_id: webhookId, provider: "dodo", event_type: event.type, occurred_at: event.timestamp });
  if (ledgerError?.code === "23505") return NextResponse.json({ received: true, duplicate: true });
  if (ledgerError) return NextResponse.json({ error: "Storage failed." }, { status: 500 });

  try {
    const payment = event.data as { payment_id?: string; total_amount?: number; currency?: string; metadata?: Record<string, string> | null };
    if (event.type === "payment.succeeded" && payment.metadata?.kind === "lifetime" && payment.payment_id) {
      await grantLifetime(admin, { payment_id: payment.payment_id, total_amount: payment.total_amount, currency: payment.currency, metadata: payment.metadata });
    } else if (event.type === "refund.succeeded" && payment.payment_id) {
      const { data: refunded } = await admin.from("purchases").update({ status: "refunded" }).eq("provider_payment_id", payment.payment_id).select("workspace_id").maybeSingle();
      if (refunded) {
        const { data: sub } = await admin.from("subscriptions").select("status").eq("workspace_id", refunded.workspace_id).maybeSingle();
        await admin.from("workspaces").update({ plan: sub && ["active", "trialing", "past_due"].includes(sub.status) ? "pro" : "free" }).eq("id", refunded.workspace_id);
      }
    } else if (event.type.startsWith("subscription.")) {
      await syncSubscription(admin, event.data as Subscription, { id: webhookId, type: event.type });
    } else if (
      (event.type === "payment.succeeded" || event.type === "payment.failed") &&
      "subscription_id" in event.data &&
      typeof event.data.subscription_id === "string"
    ) {
      const subscription = await getDodo().subscriptions.retrieve(event.data.subscription_id);
      await syncSubscription(admin, subscription, { id: webhookId, type: event.type });
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    // Release the ledger entry so the provider's retry is processed.
    await admin.from("billing_events").delete().eq("event_id", webhookId);
    console.error("[billing] webhook processing failed", (error as Error).message);
    return NextResponse.json({ error: "Processing failed." }, { status: 500 });
  }
}
