import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { track } from "@/lib/server/analytics";

const schema = z.object({
  title: z.string().trim().min(1).max(500).optional(),
  notes: z.string().max(5000).nullable().optional(),
  status: z.enum(["open", "done", "dismissed", "suggested"]).optional(),
  dueAt: z.string().datetime().nullable().optional(),
  dueHasTime: z.boolean().optional(),
  priority: z.enum(["low", "normal", "high"]).optional(),
});

export const PATCH = route<{ id: string }>(async (request, ctx, { id }) => {
  const body = await parseJson(request, schema);
  const { data, error } = await ctx.db
    .from("tasks")
    .update({
      ...(body.title ? { title: body.title } : {}),
      ...(body.notes !== undefined ? { notes: body.notes } : {}),
      ...(body.status ? { status: body.status, completed_at: body.status === "done" ? new Date().toISOString() : null } : {}),
      ...(body.dueAt !== undefined ? { due_at: body.dueAt, due_has_time: body.dueHasTime ?? false } : {}),
      ...(body.priority ? { priority: body.priority } : {}),
    })
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, "Not found.", "not_found");
  if (body.status === "done") await track(ctx.db, { name: "task_completed", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { origin: data.origin } });
  return json({ task: data });
});

export const DELETE = route<{ id: string }>(async (_request, ctx, { id }) => {
  await ctx.db.from("tasks").delete().eq("workspace_id", ctx.workspaceId).eq("id", id);
  return json({ ok: true });
});
