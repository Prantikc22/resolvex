import type { PlanId } from "@/lib/plans";

/**
 * Inbox Closer cost guardrails. Every scan is bounded so a heavy inbox can't
 * turn into a heavy AI bill: compact thread snippets, a fast model, batched,
 * and a hard thread cap per day. Scans and drafts also draw on the plan's
 * normal AI-request allowance.
 */
export const INBOX_CLOSER = {
  /** Threads looked at per scan (newest activity first). */
  threadsPerScan: 60,
  /** Threads sent to the model per call. */
  batchSize: 15,
  /** Hard daily cap on threads classified per user. */
  threadsPerDay: 200,
  /** Founding Lifetime pays once, so its daily cap is lower (still covers a busy inbox). */
  lifetimeThreadsPerDay: 120,
  /** Manual "Scan now" per day on paid plans. */
  manualScansPerDay: 3,
  /** Free: one scan a week, full detail for the first few items. */
  freeScanEveryDays: 7,
  freeVisibleItems: 3,
  /** How far back to look. */
  firstScanDays: 14,
  dailyScanDays: 3,
  freeScanDays: 7,
  /** "Waiting on them" only after this long without a reply. */
  waitingAfterHours: 48,
} as const;

export function isPaid(plan: PlanId) {
  return plan === "pro" || plan === "lifetime";
}
