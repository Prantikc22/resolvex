import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const GET = route(async (request, ctx) => {
  const kind = new URL(request.url).searchParams.get("kind");
  let query = ctx.db
    .from("entities")
    .select("id,kind,name,email,notes,updated_at,capture_entities(count)")
    .eq("workspace_id", ctx.workspaceId)
    .order("updated_at", { ascending: false })
    .limit(300);
  if (kind) query = query.eq("kind", kind);
  const { data, error } = await query;
  if (error) throw error;
  return json({
    entities: (data ?? []).map(({ capture_entities, ...e }) => ({ ...e, mentions: (capture_entities as unknown as { count: number }[])?.[0]?.count ?? 0 })),
  });
});
