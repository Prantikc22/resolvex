import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const GET = route(async (_request, ctx) => {
  const { data } = await ctx.db.from("vocabulary").select("id,term,sounds_like,created_at").eq("user_id", ctx.userId).order("term");
  return json({ vocabulary: data ?? [] });
});

export const POST = route(async (request, ctx) => {
  const body = await parseJson(request, z.object({ term: z.string().trim().min(1).max(80), soundsLike: z.array(z.string().trim().min(1).max(80)).max(10).default([]) }));
  const { data, error } = await ctx.db
    .from("vocabulary")
    .upsert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, term: body.term, sounds_like: body.soundsLike }, { onConflict: "user_id,term" })
    .select("id,term,sounds_like")
    .single();
  if (error) throw error;
  return json({ entry: data }, 201);
});

export const DELETE = route(async (request, ctx) => {
  const id = new URL(request.url).searchParams.get("id");
  if (id) await ctx.db.from("vocabulary").delete().eq("user_id", ctx.userId).eq("id", id);
  return json({ ok: true });
});
