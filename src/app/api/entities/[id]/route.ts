import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { normaliseKey } from "@/lib/text/chunk";

export const GET = route<{ id: string }>(async (_request, ctx, { id }) => {
  const { data: entity } = await ctx.db.from("entities").select("*").eq("workspace_id", ctx.workspaceId).eq("id", id).maybeSingle();
  if (!entity) throw new HttpError(404, "Not found.", "not_found");
  const { data: links } = await ctx.db.from("capture_entities").select("capture_id").eq("entity_id", id).eq("workspace_id", ctx.workspaceId);
  const captureIds = (links ?? []).map((l) => l.capture_id);
  const [captures, memories, tasks] = await Promise.all([
    captureIds.length
      ? ctx.db.from("captures").select("id,kind,title,summary,occurred_at").in("id", captureIds).eq("workspace_id", ctx.workspaceId).order("occurred_at", { ascending: false }).limit(50)
      : Promise.resolve({ data: [] }),
    ctx.db.from("memories").select("id,kind,content,status,source_capture_id,created_at").eq("workspace_id", ctx.workspaceId).contains("entity_ids", [id]).neq("status", "rejected").order("created_at", { ascending: false }).limit(50),
    captureIds.length
      ? ctx.db.from("tasks").select("id,title,status,due_at,is_commitment").eq("workspace_id", ctx.workspaceId).in("source_capture_id", captureIds).in("status", ["open", "suggested"]).limit(50)
      : Promise.resolve({ data: [] }),
  ]);
  const { normalized_name: _n, ...rest } = entity;
  void _n;
  return json({ entity: rest, captures: captures.data ?? [], memories: memories.data ?? [], tasks: tasks.data ?? [] });
});

export const PATCH = route<{ id: string }>(async (request, ctx, { id }) => {
  const body = await parseJson(request, z.object({ name: z.string().trim().min(1).max(120).optional(), email: z.string().email().nullable().optional(), notes: z.string().max(5000).nullable().optional() }));
  const { data, error } = await ctx.db
    .from("entities")
    .update({ ...(body.name ? { name: body.name, normalized_name: normaliseKey(body.name) } : {}), ...(body.email !== undefined ? { email: body.email } : {}), ...(body.notes !== undefined ? { notes: body.notes } : {}) })
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error?.code === "23505") throw new HttpError(409, "Another entry already has that name.", "duplicate");
  if (error) throw error;
  return json({ entity: data });
});

export const DELETE = route<{ id: string }>(async (_request, ctx, { id }) => {
  await ctx.db.from("entities").delete().eq("workspace_id", ctx.workspaceId).eq("id", id);
  return json({ ok: true });
});
