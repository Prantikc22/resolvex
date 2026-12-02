import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const GET = route(async (_request, ctx) => {
  const { data } = await ctx.db
    .from("conversations")
    .select("id,title,updated_at")
    .eq("workspace_id", ctx.workspaceId)
    .eq("user_id", ctx.userId)
    .order("updated_at", { ascending: false })
    .limit(50);
  return json({ conversations: data ?? [] });
});
