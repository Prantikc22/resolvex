"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { useMe } from "@/components/app/AppShell";
import { formatWhen } from "@/components/app/bits";
import { Badge, Button, Card, ErrorNote, Skeleton } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { useStoreApp } from "@/lib/client/useStoreApp";
import { metricLabels, plans, PRICING, type Metric } from "@/lib/plans";
import { cn } from "@/lib/utils";

type Status = {
  billingEnabled: boolean;
  environment: string;
  canManage: boolean;
  subscription: { status: string; periodStart: string | null; periodEnd: string | null; cancelAtPeriodEnd: boolean; hasCustomer: boolean } | null;
  usage: { plan: "free" | "pro" | "lifetime"; periodStart: string; metrics: { metric: Metric; used: number; limit: number }[] };
  lifetime?: { available: boolean; remaining: number | null; cap: number };
  yearlyAvailable?: boolean;
  payments: { id: string; amount: number; currency: string; status: string | null; createdAt: string }[];
};

const STATUS_TEXT: Record<string, string> = {
  active: "Active",
  trialing: "Trial",
  past_due: "Payment failed — retrying",
  cancelled: "Cancelled",
  expired: "Expired",
  paused: "Paused",
  created: "Awaiting payment",
  failed: "Payment failed",
};

function BillingInner() {
  const params = useSearchParams();
  const { reload: reloadMe } = useMe();
  const returning = params.get("checkout") === "return";
  const subscriptionId = params.get("subscription_id");
  const paymentId = params.get("payment_id");
  const query = returning
    ? `?sync=1${subscriptionId ? `&subscription_id=${encodeURIComponent(subscriptionId)}` : ""}${paymentId ? `&payment_id=${encodeURIComponent(paymentId)}` : ""}`
    : "";
  const { data, error, loading, reload } = useApi<Status>(`/api/billing/status${query}`);
  const [busy, setBusy] = useState<string | null>(null);
  const storeApp = useStoreApp();

  useEffect(() => {
    if (!returning || !data) return;
    if (data.usage.plan !== "free") {
      toast.success(data.usage.plan === "lifetime" ? "Welcome, founding member. Thank you!" : "You're on Pro. Thank you!");
      void reloadMe();
    } else {
      toast("We haven't received confirmation of your payment yet. This page will update once the payment provider confirms it.");
    }
  }, [returning, data, reloadMe]);

  const checkout = async (plan: "pro_monthly" | "pro_yearly" | "lifetime") => {
    setBusy(plan);
    try {
      const { checkoutUrl } = await api<{ checkoutUrl: string }>("/api/billing/checkout", { method: "POST", json: { plan } });
      window.location.href = checkoutUrl;
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(null);
    }
  };

  const portal = async () => {
    setBusy("portal");
    try {
      const { url } = await api<{ url: string | null }>("/api/billing/portal", { method: "POST" });
      if (url) window.location.href = url;
      else toast.error("The billing portal isn't available right now.");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (loading && !data) return <Skeleton className="h-72" />;
  if (error) return <ErrorNote message={error.message} onRetry={reload} />;
  if (!data) return null;
  const lifetime = data.usage.plan === "lifetime";
  const pro = data.usage.plan !== "free";
  const sub = lifetime ? null : data.subscription;
  const seatsLeft = data.lifetime?.remaining;
  const lifetimeOpen = Boolean(data.lifetime?.available) && (seatsLeft == null || seatsLeft > 0);

  return (
    <div>
      <h1 className="text-[30px] font-semibold tracking-[-0.035em] md:text-[36px]">Plan & usage</h1>
      <div className="mt-8 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1fr_1.1fr]">
        <Card className={cn("p-6 md:p-8", pro && "border-ink bg-ink text-paper")}>
          <div className="flex items-center justify-between">
            <p className="text-[20px] font-medium">{plans[data.usage.plan].name}</p>
            {sub && <Badge tone={sub.status === "active" ? "moss" : sub.status === "past_due" ? "amber" : "neutral"}>{STATUS_TEXT[sub.status] ?? sub.status}</Badge>}
          </div>
          {!storeApp && <p className="mt-4 flex items-baseline gap-2">
            <span className="display text-[56px]">${plans[data.usage.plan].priceUsd}</span>
            <span className={pro ? "text-[#9aa7bd]" : "text-muted"}>{lifetime ? "paid once" : pro ? "/ month" : "forever"}</span>
          </p>}
          {sub?.periodEnd && pro && (
            <p className="mt-2 text-[14px] text-[#d5ddeb]">{sub.cancelAtPeriodEnd ? `Ends on ${formatWhen(sub.periodEnd, undefined, false)}` : `Renews ${formatWhen(sub.periodEnd, undefined, false)}`}</p>
          )}
          {sub?.status === "past_due" && <p className="mt-3 text-[13.5px] text-amber">Your last payment failed. Update your payment method to keep Pro.</p>}
          <ul className={cn("mt-6 space-y-2 text-[14px]", pro ? "text-[#d5ddeb]" : "text-ink-2")}>
            {plans[storeApp ? data.usage.plan : lifetime ? "lifetime" : "pro"].features.map((f) => (
              <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0" />{f}</li>
            ))}
          </ul>
          {storeApp ? (
            <p className={cn("mt-8 text-[13.5px]", pro ? "text-[#d5ddeb]" : "text-muted")}>Plans can&apos;t be bought or changed in the Android app.</p>
          ) : (
          <div className="mt-8">
            {!data.canManage ? (
              <p className="text-[13px] text-muted">Only workspace admins can change the plan.</p>
            ) : lifetime ? (
              <p className="text-[13.5px] text-[#d5ddeb]">Founding member — no renewals, ever. Your allowances reset each month.</p>
            ) : pro || sub?.hasCustomer ? (
              <Button variant={pro ? "secondary" : "primary"} className={pro ? "border-night-line bg-night-2 text-paper" : ""} loading={busy === "portal"} onClick={portal}>
                Manage billing, invoices & cancellation
              </Button>
            ) : null}
            {!pro && data.canManage && (
              data.billingEnabled ? (
                <div className="mt-2 space-y-2">
                  {data.yearlyAvailable && (
                    <Button variant="signal" size="lg" className="w-full" loading={busy === "pro_yearly"} disabled={!!busy} onClick={() => checkout("pro_yearly")}>
                      Pro yearly — ${PRICING.proYearly}/year (${PRICING.proYearly / 12}/month)
                    </Button>
                  )}
                  <Button variant={data.yearlyAvailable ? "primary" : "signal"} size="lg" className="w-full" loading={busy === "pro_monthly"} disabled={!!busy} onClick={() => checkout("pro_monthly")}>
                    Pro monthly — ${PRICING.proMonthly}/month
                  </Button>
                  {data.lifetime?.available && (
                    <div className="rounded-xl border border-line bg-paper p-4">
                      <div className="flex items-baseline justify-between">
                        <p className="text-[14.5px] font-medium">Founding Lifetime — ${PRICING.lifetime} once</p>
                        {seatsLeft != null && <span className="text-[12.5px] text-muted tabular-nums">{seatsLeft} of {data.lifetime.cap} left</span>}
                      </div>
                      <p className="mt-1 text-[13px] text-muted">Every Pro capability with fair-use monthly allowances (300 voice minutes, 1,500 AI requests). Founding price ends {PRICING.lifetimeEnds}.</p>
                      <Button variant="secondary" className="mt-3 w-full" loading={busy === "lifetime"} disabled={!!busy || !lifetimeOpen} onClick={() => checkout("lifetime")}>
                        {lifetimeOpen ? "Claim a founding seat" : "Founding seats are sold out"}
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <p className="mt-2 rounded-xl border border-line bg-paper px-4 py-3 text-[13.5px] text-muted">Paid plans aren&apos;t open yet on this deployment. You&apos;ll keep everything on Free in the meantime.</p>
              )
            )}
            {!pro && <p className="mt-3 text-[12px] text-muted">Secure checkout by Dodo Payments. Cancel any time. Taxes may apply by location.</p>}
          </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-baseline justify-between">
              <p className="text-[15px] font-medium">This period</p>
              <span className="text-[12.5px] text-muted">since {formatWhen(data.usage.periodStart, "UTC", false)}</span>
            </div>
            <div className="mt-5 space-y-5">
              {data.usage.metrics.map((m) => {
                const pct = Math.min(100, (m.used / Math.max(1, m.limit)) * 100);
                const minutes = m.metric === "voice_seconds";
                return (
                  <div key={m.metric}>
                    <div className="flex justify-between text-[13.5px]">
                      <span>{metricLabels[m.metric].label}</span>
                      <span className="mono text-[12.5px] text-muted">
                        {minutes ? `${Math.floor(m.used / 60)} / ${Math.floor(m.limit / 60)} min` : `${m.used.toLocaleString()} / ${m.limit.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-2">
                      <div className={cn("h-full rounded-full transition-all duration-700", pct >= 100 ? "bg-brick" : pct > 85 ? "bg-signal" : "bg-ink")} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-5 text-[12px] leading-relaxed text-muted">On-device transcription and local Smart Paste transforms don&apos;t count toward any limit. When a limit is reached, cloud features pause until the next period — nothing is charged automatically.</p>
          </Card>

          {data.payments.length > 0 && !storeApp && (
            <Card className="p-6">
              <p className="text-[15px] font-medium">Billing history</p>
              <ul className="mt-3 divide-y divide-line-2">
                {data.payments.map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-2.5 text-[13.5px]">
                    <span>{formatWhen(p.createdAt, undefined, false)}</span>
                    <span className="mono">{(p.amount / 100).toLocaleString("en-US", { style: "currency", currency: p.currency })}</span>
                    <Badge tone={p.status === "succeeded" ? "moss" : p.status === "failed" ? "brick" : "neutral"}>{p.status ?? "—"}</Badge>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BillingPage() {
  return (
    <Suspense>
      <BillingInner />
    </Suspense>
  );
}
