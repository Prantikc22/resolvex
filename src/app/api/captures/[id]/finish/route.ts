import { after } from "next/server";
import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume } from "@/lib/server/usage";
import { track } from "@/lib/server/analytics";
import { processCapture } from "@/lib/memory/ingest";

export const maxDuration = 300;

/** Marks a live recording complete and runs meeting intelligence once. */
export const POST = route<{ id: string }>(async (request, ctx, { id }) => {
  const body = await parseJson(request, z.object({ durationSeconds: z.number().int().min(0).max(86_400).optional(), expectedPieces: z.number().int().min(0).max(10_000).optional() }));
  const { data: capture } = await ctx.db
    .from("captures")
    .select("id,kind,content,metadata,status")
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .maybeSingle();
  if (!capture) throw new HttpError(404, "Recording not found.", "not_found");
  const received = ((capture.metadata as { received?: string[] })?.received ?? []).length;
  if (body.expectedPieces !== undefined && received < body.expectedPieces)
    throw new HttpError(409, `Still uploading (${received}/${body.expectedPieces} pieces received). Keep this window open.`, "incomplete", { received });

  const extract = (capture.content ?? "").trim().length >= 120;
  if (extract) await consume(ctx, "ai_requests", 1, "meeting_intelligence");
  await ctx.db
    .from("captures")
    .update({ status: "processing", duration_seconds: body.durationSeconds ?? null })
    .eq("id", id);
  after(async () => {
    try {
      await processCapture(ctx, id, { extract });
      if (capture.kind === "meeting") await track(ctx.db, { name: "meeting_captured", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { minutes: Math.round((body.durationSeconds ?? 0) / 60) } });
    } catch (err) {
      console.error("[finish] processing failed", (err as Error).message);
    }
  });
  return json({ ok: true, status: "processing" });
});
