import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { composioConfigured, integrationCatalog } from "@/lib/integrations/composio";
import { syncConnections } from "@/lib/integrations/sync";

export const GET = route(async (request, ctx) => {
  let syncError: string | null = null;
  if (new URL(request.url).searchParams.get("sync") !== "0") {
    try {
      await syncConnections(ctx);
    } catch (error) {
      syncError = "Couldn't reach the integrations service; showing the last known state.";
      console.warn("[integrations] sync failed", (error as Error).message);
    }
  }
  const { data } = await ctx.db
    .from("integrations")
    .select("toolkit,status,account_label,updated_at")
    .eq("workspace_id", ctx.workspaceId)
    .eq("user_id", ctx.userId);
  const state = new Map((data ?? []).map((r) => [r.toolkit, r]));
  return json({
    configured: composioConfigured(),
    syncError,
    apps: integrationCatalog.map((app) => ({ ...app, connection: state.get(app.slug) ?? null })),
  });
});
