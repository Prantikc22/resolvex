import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { getDodo, grantLifetime, lifetimeSeats, syncSubscription } from "@/lib/billing/dodo";
import { dodoConfiguration } from "@/lib/billing/provider";
import { usageSummary } from "@/lib/server/usage";
import { track } from "@/lib/server/analytics";

/**
 * Subscription, usage and billing history. With ?sync=1 (after returning
 * from checkout) it pulls the authoritative subscription from Dodo, so the
 * plan updates even if the webhook is delayed. It never assumes success.
 */
export const GET = route(async (request, ctx) => {
  const url = new URL(request.url);
  const config = dodoConfiguration();
  let { data: subscription } = await ctx.db
    .from("subscriptions")
    .select("status,plan,current_period_start,current_period_end,cancel_at_period_end,provider_customer_id,provider_subscription_id")
    .eq("workspace_id", ctx.workspaceId)
    .maybeSingle();

  // Returning from a lifetime checkout: verify the payment with Dodo before granting anything.
  const paymentId = url.searchParams.get("payment_id");
  if (url.searchParams.get("sync") === "1" && paymentId && config.apiKey) {
    try {
      const payment = await getDodo().payments.retrieve(paymentId);
      if (payment.status === "succeeded" && payment.metadata?.workspace_id === ctx.workspaceId) {
        await grantLifetime(ctx.db, { payment_id: payment.payment_id, total_amount: payment.total_amount, currency: payment.currency, metadata: payment.metadata as Record<string, string> });
      }
    } catch (error) {
      console.warn("[billing] payment sync failed", (error as Error).message);
    }
  }
  if (url.searchParams.get("sync") === "1" && config.configured) {
    const subscriptionId = url.searchParams.get("subscription_id") ?? subscription?.provider_subscription_id;
    if (subscriptionId) {
      try {
        const live = await getDodo().subscriptions.retrieve(subscriptionId);
        if (live.metadata?.workspace_id === ctx.workspaceId) {
          await syncSubscription(ctx.db, live);
          await track(ctx.db, { name: "subscription_activated", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { status: live.status } });
          ({ data: subscription } = await ctx.db
            .from("subscriptions")
            .select("status,plan,current_period_start,current_period_end,cancel_at_period_end,provider_customer_id,provider_subscription_id")
            .eq("workspace_id", ctx.workspaceId)
            .maybeSingle());
        }
      } catch (error) {
        console.warn("[billing] sync failed", (error as Error).message);
      }
    }
  }

  let payments: { id: string; amount: number; currency: string; status: string | null; createdAt: string }[] = [];
  if (config.apiKey && subscription?.provider_customer_id) {
    try {
      for await (const p of getDodo().payments.list({ customer_id: subscription.provider_customer_id, page_size: 24 })) {
        payments.push({ id: p.payment_id, amount: p.total_amount, currency: p.currency, status: p.status ?? null, createdAt: p.created_at });
        if (payments.length >= 24) break;
      }
    } catch (error) {
      console.warn("[billing] history unavailable", (error as Error).message);
      payments = [];
    }
  }
  const { data: workspace } = await ctx.db.from("workspaces").select("plan").eq("id", ctx.workspaceId).single();
  const usage = await usageSummary({ ...ctx, plan: workspace?.plan ?? ctx.plan });
  const seats = await lifetimeSeats(ctx.db).catch(() => null);
  return json({
    lifetime: { available: Boolean(config.apiKey && config.lifetimeProductId), remaining: seats?.remaining ?? null, cap: seats?.cap ?? 500 },
    yearlyAvailable: Boolean(config.apiKey && config.yearlyProductId),
    billingEnabled: config.configured,
    environment: config.environment,
    canManage: ctx.role === "owner" || ctx.role === "admin",
    subscription: subscription
      ? { status: subscription.status, periodStart: subscription.current_period_start, periodEnd: subscription.current_period_end, cancelAtPeriodEnd: subscription.cancel_at_period_end, hasCustomer: Boolean(subscription.provider_customer_id) }
      : null,
    usage,
    payments,
  });
});
