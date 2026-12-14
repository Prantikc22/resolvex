/**
 * Self-hosted mode (ResolveX Community Edition). Set NEXT_PUBLIC_SELF_HOSTED=true
 * and the app runs without billing or plan limits: every workspace gets every
 * feature, the marketing site is skipped and "/" opens the app.
 */
export const SELF_HOSTED = process.env.NEXT_PUBLIC_SELF_HOSTED === "true";

/** Effectively unlimited allowances for self-hosted installs. */
export const SELF_HOSTED_LIMIT = 1_000_000_000;
