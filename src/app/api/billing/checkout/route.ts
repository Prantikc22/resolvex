import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { requireAdmin, route } from "@/lib/server/context";
import { track } from "@/lib/server/analytics";
import { getDodo, lifetimeSeats, PRO_STATUSES } from "@/lib/billing/dodo";
import { dodoConfiguration } from "@/lib/billing/provider";
import { publicAppUrl } from "@/lib/app-url";

/**
 * Real Dodo Payments checkout for Pro (monthly / yearly) or the capped
 * Founding Lifetime. Access changes only via verified webhook or sync.
 */
export const POST = route(async (request, ctx) => {
  requireAdmin(ctx);
  const { plan } = await parseJson(request, z.object({ plan: z.enum(["pro_monthly", "pro_yearly", "lifetime"]).default("pro_monthly") }));
  const config = dodoConfiguration();
  if (!config.apiKey) throw new HttpError(503, "Payments aren't switched on yet. You can keep using the free plan in the meantime.", "billing_unconfigured");
  if (ctx.plan === "lifetime") throw new HttpError(409, "You already have Founding Lifetime.", "already_lifetime");

  const productId = plan === "lifetime" ? config.lifetimeProductId : plan === "pro_yearly" ? config.yearlyProductId : config.productId;
  if (!productId) throw new HttpError(503, "That plan isn't available yet.", "plan_unavailable");

  if (plan === "lifetime") {
    const seats = await lifetimeSeats(ctx.db);
    if (seats.remaining <= 0) throw new HttpError(410, "Founding Lifetime is sold out. Pro is available monthly or yearly.", "sold_out");
  } else {
    const { data: current } = await ctx.db.from("subscriptions").select("status").eq("workspace_id", ctx.workspaceId).maybeSingle();
    if (current && PRO_STATUSES.has(current.status)) throw new HttpError(409, "This workspace is already on Pro.", "already_subscribed");
  }

  const session = await getDodo().checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }],
    customer: ctx.email ? { email: ctx.email, name: ctx.fullName ?? ctx.email.split("@")[0] } : undefined,
    metadata: { workspace_id: ctx.workspaceId, user_id: ctx.userId, plan, kind: plan === "lifetime" ? "lifetime" : "subscription" },
    return_url: `${publicAppUrl(request)}/app/billing?checkout=return&plan=${plan}`,
    customization: { theme: "light" },
  }).catch((err: { status?: number }) => {
    // Dodo answers 403 until the merchant account is approved for live payments.
    if (err?.status === 403) throw new HttpError(503, "Upgrades open very soon. You can keep using the free plan in the meantime.", "billing_pending");
    throw err;
  });
  if (!session.checkout_url) throw new HttpError(502, "The payment provider didn't return a checkout page.", "checkout_failed");
  await track(ctx.db, { name: "checkout_started", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { plan } });
  return json({ checkoutUrl: session.checkout_url });
});
