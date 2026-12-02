import { HttpError, json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { listRemoteMeetings } from "@/lib/integrations/meetings";

/** Recent Zoom / Google Meet calls with cloud transcripts, from the user's own account. */
export const GET = route(async (request, ctx) => {
  const provider = new URL(request.url).searchParams.get("provider");
  if (provider !== "zoom" && provider !== "googlemeet") throw new HttpError(400, "Choose zoom or googlemeet.", "invalid_provider");
  const { data: connection } = await ctx.db
    .from("integrations")
    .select("status")
    .eq("workspace_id", ctx.workspaceId)
    .eq("user_id", ctx.userId)
    .eq("toolkit", provider)
    .maybeSingle();
  if (connection?.status !== "active") throw new HttpError(409, `Connect ${provider === "zoom" ? "Zoom" : "Google Meet"} first.`, "not_connected");
  const meetings = await listRemoteMeetings(ctx, provider);
  const { data: imported } = await ctx.db
    .from("captures")
    .select("client_id")
    .eq("workspace_id", ctx.workspaceId)
    .in("client_id", meetings.map((m) => `${provider}:${m.id}`));
  const done = new Set((imported ?? []).map((r) => r.client_id));
  return json({ meetings: meetings.map((m) => ({ ...m, imported: done.has(`${provider}:${m.id}`) })) });
});
