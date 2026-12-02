import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume, recordCost, refund } from "@/lib/server/usage";
import { track } from "@/lib/server/analytics";
import { rewriteText } from "@/lib/ai/voice";
import { applyLocalTransform, cloudInstructions, transforms, type TransformId } from "@/lib/text/smart-paste";

const schema = z.object({
  text: z.string().min(1).max(30_000),
  transform: z.string().max(40),
  instruction: z.string().trim().max(500).optional(),
  language: z.string().trim().max(40).optional(),
  app: z.string().max(120).optional(),
});

/**
 * Smart Paste. Local transforms are normally applied on the device; this
 * endpoint handles them too (no AI, no metering) and runs language
 * transforms through the cheapest fast model.
 */
export const POST = route(async (request, ctx) => {
  const body = await parseJson(request, schema);
  const id = body.transform as TransformId;
  const transform = transforms[id];
  if (!transform) throw new HttpError(400, "Unknown transform.", "invalid_transform");

  if (transform.local) {
    const text = applyLocalTransform(id, body.text);
    if (text === null) throw new HttpError(422, "That transform doesn't fit what's on your clipboard.", "not_applicable");
    return json({ text, local: true });
  }

  const instruction =
    id === "custom"
      ? body.instruction
      : id === "translate"
        ? `Translate into ${body.language || "English"}. Keep formatting.`
        : cloudInstructions[id];
  if (!instruction) throw new HttpError(400, "Say what you want changed.", "missing_instruction");

  await consume(ctx, "ai_requests", 1, "smart_paste");
  try {
    const result = await rewriteText({ text: body.text, instruction, appName: body.app });
    await recordCost(ctx, { feature: "smart_paste", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined });
    await track(ctx.db, { name: "smart_paste_used", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { transform: id } });
    return json({ text: result.text, local: false });
  } catch (error) {
    await refund(ctx, "ai_requests", 1);
    throw error;
  }
});
