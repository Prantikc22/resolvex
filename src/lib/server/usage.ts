import "server-only";
import { HttpError } from "@/lib/server/http";
import type { RequestContext } from "@/lib/server/context";
import { limitsFor, metricLabels, type Metric } from "@/lib/plans";

/** Start of the current metering period (calendar month, or paid period). */
export async function periodStart(ctx: Pick<RequestContext, "db" | "workspaceId" | "plan">) {
  if (ctx.plan === "pro") {
    const { data } = await ctx.db
      .from("subscriptions")
      .select("current_period_start")
      .eq("workspace_id", ctx.workspaceId)
      .maybeSingle();
    if (data?.current_period_start) {
      return data.current_period_start.slice(0, 10);
    }
  }
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
    .toISOString()
    .slice(0, 10);
}

/**
 * Atomically reserves `amount` of a metric. Throws 402 with an upgrade hint
 * when the period budget would be exceeded. No unlimited inference.
 */
export async function consume(
  ctx: RequestContext,
  metric: Metric,
  amount: number,
  feature: string,
) {
  const period = await periodStart(ctx);
  const limit = limitsFor(ctx.plan, ctx.limitOverrides)[metric];
  const { data, error } = await ctx.db.rpc("consume_usage", {
    target_workspace: ctx.workspaceId,
    target_metric: metric,
    target_period: period,
    amount,
    max_allowed: limit,
  });
  if (error) throw error;
  if (data === null || data === undefined) {
    const label = metricLabels[metric].label;
    throw new HttpError(
      402,
      ctx.plan !== "free"
        ? `You've used this period's ${label.toLowerCase()} allowance. It resets at the start of your next billing period.`
        : `You've used the free ${label.toLowerCase()} allowance for this month. Upgrade to Pro for more.`,
      "limit_reached",
      { metric, plan: ctx.plan },
    );
  }
  await ctx.db.from("usage_events").insert({
    workspace_id: ctx.workspaceId,
    user_id: ctx.userId,
    metric,
    amount,
    feature,
  });
  return Number(data);
}

/** Gives back a reservation when the provider call failed. */
export async function refund(ctx: RequestContext, metric: Metric, amount: number) {
  const period = await periodStart(ctx);
  await ctx.db.rpc("consume_usage", {
    target_workspace: ctx.workspaceId,
    target_metric: metric,
    target_period: period,
    amount: -amount,
    max_allowed: Number.MAX_SAFE_INTEGER,
  });
}

export async function usageSummary(ctx: RequestContext) {
  const period = await periodStart(ctx);
  const { data } = await ctx.db
    .from("usage_counters")
    .select("metric,used")
    .eq("workspace_id", ctx.workspaceId)
    .eq("period_start", period);
  const limits = limitsFor(ctx.plan, ctx.limitOverrides);
  const used = Object.fromEntries((data ?? []).map((r) => [r.metric, Number(r.used)]));
  return {
    plan: ctx.plan,
    periodStart: period,
    metrics: (Object.keys(limits) as Metric[]).map((metric) => ({
      metric,
      used: used[metric] ?? 0,
      limit: limits[metric],
    })),
  };
}

/** Records provider cost for margin reporting (cost per customer). */
export async function recordCost(
  ctx: Pick<RequestContext, "db" | "workspaceId" | "userId">,
  entry: {
    feature: string;
    model: string;
    inputTokens?: number;
    outputTokens?: number;
    costUsd?: number;
  },
) {
  await ctx.db.from("usage_events").insert({
    workspace_id: ctx.workspaceId,
    user_id: ctx.userId,
    metric: "provider_cost",
    amount: 0,
    feature: entry.feature,
    model: entry.model,
    input_tokens: entry.inputTokens ?? null,
    output_tokens: entry.outputTokens ?? null,
    cost_usd: entry.costUsd ?? null,
  });
}
