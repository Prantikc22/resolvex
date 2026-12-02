import "server-only";
import type { RequestContext } from "@/lib/server/context";
import { composioConfigured, listConnections } from "@/lib/integrations/composio";

/** Reconciles our connection records with what Composio actually holds. */
export async function syncConnections(ctx: RequestContext) {
  if (!composioConfigured()) return;
  const live = await listConnections(ctx.workspaceId, ctx.userId);
  const byToolkit = new Map<string, (typeof live)[number]>();
  for (const c of live) {
    const prev = byToolkit.get(c.toolkit);
    if (!prev || c.status === "ACTIVE") byToolkit.set(c.toolkit, c);
  }
  const { data: rows } = await ctx.db.from("integrations").select("toolkit,status,connected_account_id").eq("workspace_id", ctx.workspaceId).eq("user_id", ctx.userId);
  for (const [toolkit, c] of byToolkit) {
    const status = c.status === "ACTIVE" ? "active" : c.status === "FAILED" || c.status === "EXPIRED" ? "error" : "pending";
    await ctx.db.from("integrations").upsert(
      { workspace_id: ctx.workspaceId, user_id: ctx.userId, toolkit, connected_account_id: c.id, status, provider: "composio" },
      { onConflict: "workspace_id,user_id,toolkit" },
    );
  }
  for (const row of rows ?? []) {
    if (!byToolkit.has(row.toolkit) && row.status !== "disconnected") {
      await ctx.db.from("integrations").update({ status: "disconnected" }).eq("workspace_id", ctx.workspaceId).eq("user_id", ctx.userId).eq("toolkit", row.toolkit);
    }
  }
}
