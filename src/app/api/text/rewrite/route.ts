import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume, recordCost, refund } from "@/lib/server/usage";
import { rewriteText } from "@/lib/ai/voice";

const schema = z.object({
  text: z.string().min(1).max(30_000),
  instruction: z.string().trim().min(2).max(500),
  app: z.string().max(120).optional(),
});

export const POST = route(async (request, ctx) => {
  const body = await parseJson(request, schema);
  await consume(ctx, "ai_requests", 1, "rewrite");
  try {
    const result = await rewriteText({ text: body.text, instruction: body.instruction, appName: body.app });
    await recordCost(ctx, { feature: "rewrite", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined });
    return json({ text: result.text });
  } catch (error) {
    await refund(ctx, "ai_requests", 1);
    throw error;
  }
});
