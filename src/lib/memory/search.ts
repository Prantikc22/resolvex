import "server-only";
import { embed, models, toPgVector } from "@/lib/ai/openrouter";
import type { RequestContext } from "@/lib/server/context";
import { recordCost } from "@/lib/server/usage";
import { searchTerms, timeScope } from "@/lib/text/intent";

export type Evidence = {
  ref: number;
  captureId: string;
  chunkId?: string;
  memoryId?: string;
  title: string;
  kind: string;
  occurredAt: string;
  startMs: number | null;
  speaker: string | null;
  excerpt: string;
  confirmed?: boolean;
};

type Ctx = Pick<RequestContext, "db" | "workspaceId" | "userId" | "timezone">;

/**
 * Hybrid retrieval (Postgres full-text + vector similarity, fused in SQL).
 * One cheap embedding call per query; falls back to full-text when
 * embeddings are unavailable.
 */
export async function searchMemory(
  ctx: Ctx,
  query: string,
  options: { limit?: number; kinds?: string[]; useEmbedding?: boolean } = {},
): Promise<Evidence[]> {
  const terms = searchTerms(query);
  const ftsQuery = terms.length ? terms.join(" or ") : query;
  const since = timeScope(query, ctx.timezone);
  let vector: number[] | undefined;
  if (options.useEmbedding !== false) {
    const embedded = await embed([query]);
    if (embedded) {
      vector = embedded.vectors[0];
      await recordCost(ctx, {
        feature: "embedding_query",
        model: models.embed(),
        inputTokens: embedded.inputTokens,
        costUsd: embedded.costUsd ?? undefined,
      });
    }
  }

  const [{ data: chunks, error }, memories] = await Promise.all([
    ctx.db.rpc("search_memory", {
      target_workspace: ctx.workspaceId,
      query_text: ftsQuery,
      query_embedding: toPgVector(vector),
      match_count: options.limit ?? 10,
      kinds: options.kinds ?? null,
      since: since?.toISOString() ?? null,
    }),
    searchMemoryItems(ctx, ftsQuery, vector),
  ]);
  if (error) throw error;

  const evidence: Evidence[] = [];
  for (const memory of memories) {
    evidence.push({
      ref: evidence.length + 1,
      captureId: memory.source_capture_id,
      memoryId: memory.id,
      title: memory.captures?.title ?? "Memory",
      kind: memory.kind,
      occurredAt: memory.captures?.occurred_at ?? memory.created_at,
      startMs: null,
      speaker: null,
      excerpt: memory.source_quote ? `${memory.content} (“${memory.source_quote}”)` : memory.content,
      confirmed: memory.status === "confirmed",
    });
  }
  for (const chunk of (chunks ?? []) as {
    chunk_id: string;
    capture_id: string;
    content: string;
    start_ms: number | null;
    speaker: string | null;
    title: string;
    kind: string;
    occurred_at: string;
  }[]) {
    evidence.push({
      ref: evidence.length + 1,
      captureId: chunk.capture_id,
      chunkId: chunk.chunk_id,
      title: chunk.title,
      kind: chunk.kind,
      occurredAt: chunk.occurred_at,
      startMs: chunk.start_ms,
      speaker: chunk.speaker,
      excerpt: chunk.content,
    });
  }
  return evidence;
}

async function searchMemoryItems(ctx: Ctx, ftsQuery: string, vector?: number[]) {
  type Row = {
    id: string;
    kind: string;
    content: string;
    status: string;
    source_quote: string | null;
    source_capture_id: string;
    created_at: string;
    captures: { title: string; occurred_at: string } | null;
  };
  const { data } = await ctx.db
    .from("memories")
    .select("id,kind,content,status,source_quote,source_capture_id,created_at,captures(title,occurred_at)")
    .eq("workspace_id", ctx.workspaceId)
    .neq("status", "rejected")
    .not("source_capture_id", "is", null)
    .textSearch("search", ftsQuery, { type: "websearch", config: "english" })
    .limit(6);
  void vector;
  return ((data ?? []) as unknown as Row[]).map((row) => ({
    ...row,
    captures: Array.isArray(row.captures) ? row.captures[0] : row.captures,
  }));
}

export function evidenceBlock(evidence: Evidence[], timeZone: string) {
  return evidence
    .map((e) => {
      const date = new Intl.DateTimeFormat("en-US", {
        timeZone,
        dateStyle: "medium",
      }).format(new Date(e.occurredAt));
      const status = e.memoryId ? (e.confirmed ? " (confirmed memory)" : " (AI-suggested memory, unconfirmed)") : "";
      return `[${e.ref}] ${e.kind} "${e.title}" — ${date}${status}${e.speaker ? ` — ${e.speaker}` : ""}\n${e.excerpt.slice(0, 1200)}`;
    })
    .join("\n\n");
}
