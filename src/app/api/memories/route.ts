import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { embed, toPgVector } from "@/lib/ai/openrouter";

export const GET = route(async (request, ctx) => {
  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const kind = url.searchParams.get("kind");
  let query = ctx.db
    .from("memories")
    .select("id,kind,content,status,origin,confidence,source_quote,source_capture_id,relevant_at,created_at,captures(title,kind,occurred_at)")
    .eq("workspace_id", ctx.workspaceId)
    .order("created_at", { ascending: false })
    .limit(200);
  query = status ? query.eq("status", status) : query.neq("status", "rejected");
  if (kind) query = query.eq("kind", kind);
  const { data, error } = await query;
  if (error) throw error;
  return json({ memories: data ?? [] });
});

/** Something the user explicitly wants remembered. Confirmed by definition. */
export const POST = route(async (request, ctx) => {
  const body = await parseJson(
    request,
    z.object({ content: z.string().trim().min(2).max(2000), kind: z.enum(["fact", "preference", "decision", "commitment", "date"]).default("fact") }),
  );
  const vector = await embed([body.content]);
  const { data, error } = await ctx.db
    .from("memories")
    .insert({
      workspace_id: ctx.workspaceId,
      user_id: ctx.userId,
      kind: body.kind,
      content: body.content,
      status: "confirmed",
      origin: "user",
      embedding: toPgVector(vector?.vectors[0]),
    })
    .select("id,kind,content,status,origin,created_at")
    .single();
  if (error) throw error;
  return json({ memory: data }, 201);
});
