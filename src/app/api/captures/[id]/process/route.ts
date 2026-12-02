import { after } from "next/server";
import { HttpError, json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume } from "@/lib/server/usage";
import { processCapture } from "@/lib/memory/ingest";

export const maxDuration = 300;

/** Re-runs intelligence (e.g. after a failure or an edited transcript). */
export const POST = route<{ id: string }>(async (_request, ctx, { id }) => {
  const { data: capture } = await ctx.db.from("captures").select("id,status").eq("workspace_id", ctx.workspaceId).eq("id", id).maybeSingle();
  if (!capture) throw new HttpError(404, "Not found.", "not_found");
  if (capture.status === "processing") return json({ ok: true, status: "processing" });
  await consume(ctx, "ai_requests", 1, "reprocess");
  await ctx.db.from("captures").update({ status: "processing" }).eq("id", id);
  after(async () => {
    try {
      await processCapture(ctx, id);
    } catch (err) {
      console.error("[process]", (err as Error).message);
    }
  });
  return json({ ok: true, status: "processing" });
});
