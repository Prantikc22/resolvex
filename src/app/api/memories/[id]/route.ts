import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { embed, toPgVector } from "@/lib/ai/openrouter";

export const PATCH = route<{ id: string }>(async (request, ctx, { id }) => {
  const body = await parseJson(request, z.object({ status: z.enum(["confirmed", "rejected", "suggested"]).optional(), content: z.string().trim().min(2).max(2000).optional() }));
  const vector = body.content ? await embed([body.content]) : null;
  const { data, error } = await ctx.db
    .from("memories")
    .update({
      ...(body.status ? { status: body.status } : {}),
      ...(body.content ? { content: body.content, embedding: toPgVector(vector?.vectors[0]) } : {}),
    })
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .select("id,status,content")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, "Not found.", "not_found");
  return json({ memory: data });
});

export const DELETE = route<{ id: string }>(async (_request, ctx, { id }) => {
  await ctx.db.from("memories").delete().eq("workspace_id", ctx.workspaceId).eq("id", id);
  return json({ ok: true });
});
