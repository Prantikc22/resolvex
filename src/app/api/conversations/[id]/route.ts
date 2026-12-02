import { HttpError, json } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const GET = route<{ id: string }>(async (_request, ctx, { id }) => {
  const { data: conversation } = await ctx.db.from("conversations").select("id,title").eq("id", id).eq("workspace_id", ctx.workspaceId).eq("user_id", ctx.userId).maybeSingle();
  if (!conversation) throw new HttpError(404, "Not found.", "not_found");
  const { data: messages } = await ctx.db
    .from("messages")
    .select("id,role,content,citations,plan_id,context,created_at")
    .eq("conversation_id", id)
    .order("created_at");
  return json({ conversation, messages: messages ?? [] });
});

export const DELETE = route<{ id: string }>(async (_request, ctx, { id }) => {
  await ctx.db.from("conversations").delete().eq("id", id).eq("workspace_id", ctx.workspaceId).eq("user_id", ctx.userId);
  return json({ ok: true });
});
