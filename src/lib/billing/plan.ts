import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { appsumoTierLimits, plans, type Metric, type PlanId, type PlanLimits } from "@/lib/plans";

const PRO_STATUSES = new Set(["active", "trialing", "past_due"]);

/**
 * Works out a workspace's plan from everything that can grant one and saves it:
 * a paid Founding Lifetime purchase, a live Pro subscription, and active AppSumo
 * licenses. Lifetime purchases keep their precedence over a subscription, as
 * before. AppSumo tiers set per-workspace allowances in settings.limits, marked
 * with limits_source "appsumo" so manual overrides are never touched.
 */
export async function recomputeWorkspacePlan(admin: SupabaseClient, workspaceId: string) {
  const [{ count: lifetimePurchases }, { data: sub }, { data: licenses }, { data: workspace }] = await Promise.all([
    admin.from("purchases").select("id", { count: "exact", head: true }).eq("workspace_id", workspaceId).eq("kind", "lifetime").eq("status", "paid"),
    admin.from("subscriptions").select("status").eq("workspace_id", workspaceId).maybeSingle(),
    admin.from("appsumo_licenses").select("tier").eq("workspace_id", workspaceId).eq("status", "active"),
    admin.from("workspaces").select("settings").eq("id", workspaceId).maybeSingle(),
  ]);
  if (!workspace) return null;

  const tier = Math.max(0, ...(licenses ?? []).map((l) => Number(l.tier) || 1));
  const proActive = Boolean(sub && PRO_STATUSES.has(sub.status));
  const plan: PlanId = lifetimePurchases ? "lifetime" : proActive ? "pro" : tier ? "lifetime" : "free";

  const settings = { ...((workspace.settings as Record<string, unknown>) ?? {}) };
  if (tier && plan === "lifetime") {
    const base = plans.lifetime.limits;
    const extra = appsumoTierLimits(tier);
    // A Founding Lifetime purchase never loses allowance to a smaller AppSumo tier.
    const limits = Object.fromEntries(
      (Object.keys(base) as Metric[]).map((m) => [m, lifetimePurchases ? Math.max(base[m], extra[m]) : extra[m]]),
    ) as PlanLimits;
    settings.limits = limits;
    settings.limits_source = "appsumo";
    settings.appsumo_tier = tier;
  } else if (settings.limits_source === "appsumo") {
    delete settings.limits;
    delete settings.limits_source;
    delete settings.appsumo_tier;
  }

  const { error } = await admin.from("workspaces").update({ plan, settings }).eq("id", workspaceId);
  if (error) throw error;
  return plan;
}
