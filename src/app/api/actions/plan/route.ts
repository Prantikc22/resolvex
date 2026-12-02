import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume, refund } from "@/lib/server/usage";
import { track } from "@/lib/server/analytics";
import { createPlan } from "@/lib/actions/plan";

export const maxDuration = 120;

export const POST = route(async (request, ctx) => {
  const body = await parseJson(request, z.object({ instruction: z.string().trim().min(3).max(2000), captureId: z.string().uuid().optional() }));
  await consume(ctx, "ai_requests", 1, "plan");
  try {
    const plan = await createPlan(ctx, body.instruction, { captureId: body.captureId });
    await track(ctx.db, { name: "plan_created", userId: ctx.userId, workspaceId: ctx.workspaceId });
    return json(plan, 201);
  } catch (error) {
    await refund(ctx, "ai_requests", 1);
    throw error;
  }
});
