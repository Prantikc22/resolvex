import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const PATCH = route<{ id: string }>(async (request, ctx, { id }) => {
  const body = await parseJson(request, z.object({ status: z.enum(["dismissed", "cancelled", "scheduled"]).optional(), remindAt: z.string().datetime().optional() }));
  const { data } = await ctx.db
    .from("reminders")
    .update({ ...(body.status ? { status: body.status } : {}), ...(body.remindAt ? { remind_at: body.remindAt, status: "scheduled", delivered_at: null } : {}) })
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  return json({ reminder: data });
});

export const DELETE = route<{ id: string }>(async (_request, ctx, { id }) => {
  await ctx.db.from("reminders").delete().eq("workspace_id", ctx.workspaceId).eq("id", id);
  return json({ ok: true });
});
