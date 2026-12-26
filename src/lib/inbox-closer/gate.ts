import { HttpError } from "@/lib/server/http";
import type { PlanId } from "@/lib/plans";
import { isPaid } from "@/lib/inbox-closer/policy";

/** Inbox Closer reads mail and runs AI every day, so it is on paid plans only. */
export function requireInboxCloser(plan: PlanId) {
  if (!isPaid(plan)) throw new HttpError(402, "Inbox Closer is part of Pro. Upgrade to connect your inbox.", "upgrade_required", { upgrade: true });
}
