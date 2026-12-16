/**
 * Commercial packaging. One paid plan, all capabilities, pooled metered usage.
 * Allowances are configurable here (and overridable per workspace through
 * workspaces.settings.limits) and are enforced on the server.
 */
export type PlanId = "free" | "pro" | "lifetime";

/** Prices in USD. Pro yearly is billed $180/year (= $15/month). */
export const PRICING = { proMonthly: 19, proYearly: 180, lifetime: 249, lifetimeCap: 500, lifetimeEnds: "Dec 31" } as const;
export type Metric =
  | "voice_seconds"
  | "ai_requests"
  | "context_requests"
  | "actions";

export type PlanLimits = Record<Metric, number>;

export const plans: Record<
  PlanId,
  {
    id: PlanId;
    name: string;
    priceUsd: number;
    tagline: string;
    limits: PlanLimits;
    features: string[];
  }
> = {
  free: {
    id: "free",
    name: "Free",
    priceUsd: 0,
    tagline: "Everything, in small portions. No card required.",
    limits: {
      voice_seconds: 60 * 60,
      ai_requests: 150,
      context_requests: 25,
      actions: 25,
    },
    features: [
      "Unlimited on-device transcription",
      "60 minutes of cloud voice a month",
      "Inbox Closer: a weekly scan, top 3 loops drafted",
      "Booked: your own booking page",
      "150 AI requests a month",
      "25 screen-context questions",
      "Notes, voice notes and tasks",
      "Searchable memory",
      "Smart Paste (local transforms are unlimited)",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceUsd: 19,
    tagline: "For people whose work runs on conversations.",
    limits: {
      voice_seconds: 600 * 60,
      ai_requests: 3000,
      context_requests: 600,
      actions: 1000,
    },
    features: [
      "600 minutes of cloud voice a month",
      "Cross-app dictation with all writing modes",
      "AI meeting notes, decisions and action items",
      "Inbox Closer: every reply you owe, found and drafted daily",
      "Booked: your own booking page with real free slots",
      "Linked: your memory in Claude, Cursor, Zapier and Make",
      "Persistent, source-linked memory",
      "Contextual screen assistance",
      "Follow-up drafting and approved actions",
      "Gmail and Google Calendar actions via your own accounts",
      "Priority processing",
    ],
  },
  lifetime: {
    id: "lifetime",
    name: "Founding Lifetime",
    priceUsd: 249,
    tagline: "Pay once. Limited to the first 500 members.",
    limits: {
      voice_seconds: 300 * 60,
      ai_requests: 1500,
      context_requests: 300,
      actions: 500,
    },
    features: [
      "Every Pro capability, for life",
      "Inbox Closer: daily scans and drafted replies, for life",
      "Booked booking page and Linked (Claude, Cursor, Zapier)",
      "300 minutes of cloud voice every month",
      "1,500 AI requests every month",
      "Unlimited on-device transcription and Smart Paste",
      "All future apps (Mac, iPhone, web) included",
      "Fair-use monthly allowances that reset — no surprise bills",
    ],
  },
};

/**
 * AppSumo lifetime tiers. Buyers get the "lifetime" plan with these monthly
 * allowances (tier 2 matches Founding Lifetime, tier 3 matches Pro).
 */
export const APPSUMO_TIERS: Record<number, { name: string; limits: PlanLimits }> = {
  1: { name: "Solo", limits: { voice_seconds: 120 * 60, ai_requests: 600, context_requests: 120, actions: 200 } },
  2: { name: "Plus", limits: { voice_seconds: 300 * 60, ai_requests: 1500, context_requests: 300, actions: 500 } },
  3: { name: "Pro for life", limits: { voice_seconds: 600 * 60, ai_requests: 3000, context_requests: 600, actions: 1000 } },
};

export function appsumoTierLimits(tier: number): PlanLimits {
  return APPSUMO_TIERS[Math.min(3, Math.max(1, Math.round(tier) || 1))].limits;
}

export const metricLabels: Record<Metric, { label: string; unit: string }> = {
  voice_seconds: { label: "Cloud voice", unit: "min" },
  ai_requests: { label: "AI requests", unit: "requests" },
  context_requests: { label: "Screen context", unit: "questions" },
  actions: { label: "Actions", unit: "actions" },
};

export function limitsFor(
  plan: PlanId,
  overrides?: Partial<PlanLimits> | null,
): PlanLimits {
  return { ...plans[plan].limits, ...(overrides ?? {}) };
}

export function formatMetric(metric: Metric, value: number) {
  if (metric === "voice_seconds") return `${Math.floor(value / 60)}`;
  return `${Math.round(value)}`;
}
