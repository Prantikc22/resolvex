import { after } from "next/server";
import { z } from "zod";
import { chatJson, models } from "@/lib/ai/openrouter";
import { searchMemory } from "@/lib/memory/search";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { consume, recordCost, refund } from "@/lib/server/usage";
import { track } from "@/lib/server/analytics";
import type { Segment } from "@/lib/text/chunk";
import { latestQuestion } from "@/lib/text/live";

export const maxDuration = 60;

/**
 * Live coach during a recorded call. Only when another participant asks a
 * question does it spend one fast AI call to suggest what you could say,
 * grounded in the conversation so far and your memory.
 */
export const POST = route<{ id: string }>(async (request, ctx, { id }) => {
  const body = await parseJson(request, z.object({ lastQuestion: z.string().max(1000).nullish() }));
  const { data: capture } = await ctx.db
    .from("captures")
    .select("id,title,segments,status")
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .maybeSingle();
  if (!capture) throw new HttpError(404, "Recording not found.", "not_found");
  const segments = (capture.segments ?? []) as Segment[];
  const question = latestQuestion(segments, body.lastQuestion);
  if (!question) return json({ question: null, suggestions: [] });

  // Someone is waiting for an answer mid-call: look up memory while reserving.
  const [memory] = await Promise.all([
    searchMemory(ctx, question, { limit: 4, useEmbedding: false }).catch(() => []),
    consume(ctx, "context_requests", 1, "live_coach"),
  ]);
  try {
    const transcript = segments.slice(-60).map((s) => `${s.speaker ? `${s.speaker}: ` : ""}${s.text}`).join("\n").slice(-8000);
    const result = await chatJson<{ suggestions?: string[]; facts?: { text: string; source: string }[] }>({
      model: models.fast(),
      noReasoning: true,
      temperature: 0.3,
      maxTokens: 500,
      timeoutMs: 20_000,
      messages: [
        {
          role: "system",
          content: `You are a discreet live meeting coach for the user ("You" in the transcript). Someone just asked a question. Return JSON {"suggestions": [2 short things the user could say next, best first, each under 22 words, natural spoken language, no dashes], "facts": [up to 2 relevant facts from MEMORY as {"text","source"}]}. The user will say this out loud, so a made-up claim is worse than no answer. State something about the user's product, company, price, customers, dates or abilities only if it is written in the TRANSCRIPT or MEMORY. If the answer isn't there, don't argue the case: suggest one honest holding line and one good question back, using what the others said they care about.`,
        },
        {
          role: "user",
          content: `QUESTION JUST ASKED: ${question}\n\nTRANSCRIPT (most recent last):\n${transcript}\n\nMEMORY:\n${memory.map((m) => `- ${m.excerpt.slice(0, 300)} (${m.title})`).join("\n") || "(none)"}`,
        },
      ],
    });
    after(async () => {
      await recordCost(ctx, { feature: "live_coach", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined });
      await track(ctx.db, { name: "context_question", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { live: true } });
    });
    return json({ question, suggestions: (result.data.suggestions ?? []).slice(0, 2), facts: (result.data.facts ?? []).slice(0, 2) });
  } catch (error) {
    await refund(ctx, "context_requests", 1);
    throw error;
  }
});
