import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { track } from "@/lib/server/analytics";
import { searchMemory } from "@/lib/memory/search";

/** Retrieval only — no generation, no AI request metered. */
export const GET = route(async (request, ctx) => {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return json({ results: [] });
  const results = await searchMemory(ctx, q, { limit: 15 });
  await track(ctx.db, { name: "memory_searched", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { results: results.length } });
  return json({ results });
});
