import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const GET = route(async (_request, ctx) => {
  const { data } = await ctx.db
    .from("devices")
    .select("id,name,platform,app_version,last_seen_at,created_at,revoked_at")
    .eq("user_id", ctx.userId)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });
  return json({ devices: data ?? [], current: ctx.deviceId });
});
