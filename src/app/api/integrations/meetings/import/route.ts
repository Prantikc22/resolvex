import { after } from "next/server";
import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume } from "@/lib/server/usage";
import { fetchRemoteTranscript } from "@/lib/integrations/meetings";
import { processCapture } from "@/lib/memory/ingest";

export const maxDuration = 300;

export const POST = route(async (request, ctx) => {
  const body = await parseJson(
    request,
    z.object({ provider: z.enum(["zoom", "googlemeet"]), id: z.string().min(1).max(300), title: z.string().max(200).optional(), startedAt: z.string().nullable().optional() }),
  );
  const { segments } = await fetchRemoteTranscript(ctx, body.provider, body.id);
  if (!segments.length) throw new HttpError(422, "That transcript is empty.", "empty_transcript");
  const { data: capture, error } = await ctx.db
    .from("captures")
    .upsert(
      {
        workspace_id: ctx.workspaceId,
        user_id: ctx.userId,
        kind: "meeting",
        title: body.title || (body.provider === "zoom" ? "Zoom meeting" : "Google Meet"),
        content: segments.map((s) => s.text).join(" "),
        segments,
        status: "processing",
        source_app: body.provider === "zoom" ? "Zoom" : "Google Meet",
        occurred_at: body.startedAt ?? new Date().toISOString(),
        client_id: `${body.provider}:${body.id}`,
        metadata: { imported_from: body.provider, engine: body.provider },
      },
      { onConflict: "workspace_id,client_id" },
    )
    .select("id")
    .single();
  if (error) throw error;
  await consume(ctx, "ai_requests", 1, "meeting_import");
  after(async () => {
    try {
      await processCapture(ctx, capture.id);
    } catch (err) {
      console.error("[meeting-import]", (err as Error).message);
    }
  });
  return json({ captureId: capture.id }, 201);
});
