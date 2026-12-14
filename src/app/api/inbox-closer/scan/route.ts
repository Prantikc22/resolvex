import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { track } from "@/lib/server/analytics";
import { scanInbox } from "@/lib/inbox-closer/scan";
import { listInbox } from "@/lib/inbox-closer/list";

export const maxDuration = 120;

export const POST = route(async (_request, ctx) => {
  const result = await scanInbox(ctx, "manual");
  await track(ctx.db, { name: "inbox_scan", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { found: result.found, threads: result.threads } });
  return json({ result, ...(await listInbox(ctx)) });
});
