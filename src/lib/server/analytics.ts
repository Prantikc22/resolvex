import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { productAnalyticsAllowed } from "@/lib/privacy";

/**
 * First-party product analytics for the activation and outcome metrics.
 * Properties must never contain transcript text, screenshots or emails.
 */
export const trackedEvents = [
  "signup_completed",
  "onboarding_completed",
  "desktop_linked",
  "dictation_completed",
  "dictation_failed",
  "dictation_undone",
  "voice_note_saved",
  "meeting_started",
  "meeting_captured",
  "memory_searched",
  "assistant_answered",
  "context_question",
  "smart_paste_used",
  "plan_created",
  "action_approved",
  "action_completed",
  "action_failed",
  "inbox_scan",
  "inbox_draft",
  "inbox_sort",
  "inbox_undo",
  "inbox_unsubscribe",
  "booking_created",
  "webhook_created",
  "task_completed",
  "checkout_started",
  "subscription_activated",
  "time_saved_feedback",
] as const;
export type TrackedEvent = (typeof trackedEvents)[number];

export async function track(
  db: SupabaseClient,
  event: {
    name: TrackedEvent;
    userId?: string | null;
    workspaceId?: string | null;
    properties?: Record<string, string | number | boolean | null>;
  },
) {
  const requestHeaders = await headers();
  if (!productAnalyticsAllowed(requestHeaders.get("cookie"), requestHeaders.get("authorization"))) return;

  const { error } = await db.from("analytics_events").insert({
    name: event.name,
    user_id: event.userId ?? null,
    workspace_id: event.workspaceId ?? null,
    properties: event.properties ?? {},
  });
  if (error) console.warn("[analytics]", error.message);
}

export async function audit(
  db: SupabaseClient,
  entry: {
    workspaceId: string;
    userId: string;
    action: string;
    target?: string;
    metadata?: Record<string, unknown>;
  },
) {
  await db.from("audit_log").insert({
    workspace_id: entry.workspaceId,
    user_id: entry.userId,
    action: entry.action,
    target: entry.target ?? null,
    metadata: entry.metadata ?? {},
  });
}
