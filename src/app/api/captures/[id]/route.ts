import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { audit } from "@/lib/server/analytics";

export const GET = route<{ id: string }>(async (_request, ctx, { id }) => {
  const { data: capture } = await ctx.db
    .from("captures")
    .select("*")
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .maybeSingle();
  if (!capture) throw new HttpError(404, "Not found.", "not_found");
  const [entities, memories, tasks, actions] = await Promise.all([
    ctx.db.from("capture_entities").select("entities(id,kind,name)").eq("capture_id", id).eq("workspace_id", ctx.workspaceId),
    ctx.db.from("memories").select("id,kind,content,status,source_quote,origin").eq("workspace_id", ctx.workspaceId).eq("source_capture_id", id).neq("status", "rejected"),
    ctx.db.from("tasks").select("id,title,status,due_at,due_has_time,owner_name,source_quote,is_commitment").eq("workspace_id", ctx.workspaceId).eq("source_capture_id", id).neq("status", "dismissed"),
    ctx.db.from("actions").select("id,kind,title,status,plan_id,created_at").eq("workspace_id", ctx.workspaceId).eq("source_capture_id", id).order("created_at", { ascending: false }).limit(20),
  ]);
  const { search: _search, ...rest } = capture;
  void _search;
  return json({
    capture: rest,
    entities: (entities.data ?? []).map((e) => (Array.isArray(e.entities) ? e.entities[0] : e.entities)).filter(Boolean),
    memories: memories.data ?? [],
    tasks: tasks.data ?? [],
    actions: actions.data ?? [],
  });
});

const patchSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().max(400_000).optional(),
  includeInMemory: z.boolean().optional(),
});

export const PATCH = route<{ id: string }>(async (request, ctx, { id }) => {
  const body = await parseJson(request, patchSchema);
  const { data, error } = await ctx.db
    .from("captures")
    .update({
      ...(body.title ? { title: body.title } : {}),
      ...(body.content !== undefined ? { content: body.content } : {}),
      ...(body.includeInMemory !== undefined ? { include_in_memory: body.includeInMemory } : {}),
    })
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .select("id,title,include_in_memory")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, "Not found.", "not_found");
  return json({ capture: data });
});

/** Deletes the capture, its transcript, chunks, stored audio and links. */
export const DELETE = route<{ id: string }>(async (_request, ctx, { id }) => {
  const { data: capture } = await ctx.db
    .from("captures")
    .select("id,kind")
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .maybeSingle();
  if (!capture) throw new HttpError(404, "Not found.", "not_found");
  const { data: files } = await ctx.db.storage.from("captures").list(`${ctx.workspaceId}/${id}`);
  if (files?.length) await ctx.db.storage.from("captures").remove(files.map((f) => `${ctx.workspaceId}/${id}/${f.name}`));
  // Memories that only existed because of this capture go with it.
  await ctx.db.from("memories").delete().eq("workspace_id", ctx.workspaceId).eq("source_capture_id", id).eq("origin", "ai_inferred");
  await ctx.db.from("tasks").delete().eq("workspace_id", ctx.workspaceId).eq("source_capture_id", id).eq("status", "suggested");
  const { error } = await ctx.db.from("captures").delete().eq("workspace_id", ctx.workspaceId).eq("id", id);
  if (error) throw error;
  await audit(ctx.db, { workspaceId: ctx.workspaceId, userId: ctx.userId, action: "capture.deleted", target: id, metadata: { kind: capture.kind } });
  return json({ ok: true });
});
