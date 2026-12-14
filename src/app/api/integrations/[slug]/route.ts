import { HttpError, json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { audit } from "@/lib/server/analytics";
import { catalogApp, disconnect, startConnection } from "@/lib/integrations/composio";
import { publicAppUrl } from "@/lib/app-url";

/** Starts the provider's own OAuth flow (hosted by Composio). */
export const POST = route<{ slug: string }>(async (request, ctx, { slug }) => {
  const app = catalogApp(slug);
  if (!app || app.status !== "available") throw new HttpError(400, "That app isn't available to connect yet.", "unavailable");
  // Only known in-app pages can be returned to after connecting.
  const back = new URL(request.url).searchParams.get("return");
  const returnTo = back && ["/app/inbox-closer", "/app/booked", "/app/linked"].includes(back) ? `&return=${encodeURIComponent(back)}` : "";
  const callbackUrl = `${publicAppUrl(request)}/api/integrations/callback?toolkit=${slug}${returnTo}`;
  const { redirectUrl } = await startConnection({ workspaceId: ctx.workspaceId, userId: ctx.userId, toolkit: slug, callbackUrl });
  await ctx.db.from("integrations").upsert(
    { workspace_id: ctx.workspaceId, user_id: ctx.userId, toolkit: slug, status: "pending", provider: "composio" },
    { onConflict: "workspace_id,user_id,toolkit" },
  );
  return json({ redirectUrl });
});

export const DELETE = route<{ slug: string }>(async (_request, ctx, { slug }) => {
  const { data } = await ctx.db
    .from("integrations")
    .select("connected_account_id")
    .eq("workspace_id", ctx.workspaceId)
    .eq("user_id", ctx.userId)
    .eq("toolkit", slug)
    .maybeSingle();
  if (data?.connected_account_id) {
    try {
      await disconnect(data.connected_account_id);
    } catch (error) {
      console.warn("[integrations] provider disconnect failed", (error as Error).message);
      throw new HttpError(502, "We couldn't revoke the connection with the provider. Please try again.", "disconnect_failed");
    }
  }
  await ctx.db.from("integrations").update({ status: "disconnected", connected_account_id: null }).eq("workspace_id", ctx.workspaceId).eq("user_id", ctx.userId).eq("toolkit", slug);
  await audit(ctx.db, { workspaceId: ctx.workspaceId, userId: ctx.userId, action: "integration.disconnected", target: slug });
  return json({ ok: true });
});
