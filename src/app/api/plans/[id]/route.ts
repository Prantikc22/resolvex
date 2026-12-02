import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const GET = route<{ id: string }>(async (_request, ctx, { id }) => {
  const { data } = await ctx.db
    .from("action_plans")
    .select("id,instruction,summary,evidence,status,created_at,actions(id,kind,title,status,payload,result,error,external,requires_approval,position,updated_at)")
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .maybeSingle();
  if (!data) throw new HttpError(404, "Not found.", "not_found");
  return json({ plan: { ...data, actions: [...(data.actions ?? [])].sort((a, b) => a.position - b.position) } });
});

export const PATCH = route<{ id: string }>(async (request, ctx, { id }) => {
  const { status } = await parseJson(request, z.object({ status: z.enum(["open", "done", "cancelled"]) }));
  if (status === "cancelled") {
    await ctx.db.from("actions").update({ status: "cancelled" }).eq("plan_id", id).eq("workspace_id", ctx.workspaceId).in("status", ["proposed", "approved"]);
  }
  await ctx.db.from("action_plans").update({ status }).eq("id", id).eq("workspace_id", ctx.workspaceId);
  return json({ ok: true });
});
