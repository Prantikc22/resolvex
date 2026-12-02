import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route, type RequestContext } from "@/lib/server/context";
import { consume, recordCost, refund } from "@/lib/server/usage";
import { track } from "@/lib/server/analytics";
import { answer, citedRefs } from "@/lib/ai/assistant";
import { searchMemory, type Evidence } from "@/lib/memory/search";
import { classify } from "@/lib/text/intent";
import { formatInZone } from "@/lib/text/dates";
import { createPlan } from "@/lib/actions/plan";

export const maxDuration = 120;

const schema = z.object({
  message: z.string().trim().min(1).max(4000),
  conversationId: z.string().uuid().optional(),
  useMemory: z.boolean().default(true),
  captureId: z.string().uuid().optional(),
  /** Live help during a meeting that is being recorded. */
  meetingCaptureId: z.string().uuid().optional(),
  context: z
    .object({
      selection: z.string().max(20_000).nullish(),
      appName: z.string().max(120).nullish(),
      windowTitle: z.string().max(300).nullish(),
      screenshot: z
        .string()
        .max(3_000_000)
        .regex(/^data:image\/(png|jpeg|webp);base64,/)
        .nullish(),
    })
    .default({}),
});

async function conversationFor(ctx: RequestContext, id: string | undefined, firstMessage: string) {
  if (id) {
    const { data } = await ctx.db.from("conversations").select("id").eq("id", id).eq("workspace_id", ctx.workspaceId).eq("user_id", ctx.userId).maybeSingle();
    if (data) return data.id as string;
  }
  const { data, error } = await ctx.db
    .from("conversations")
    .insert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, title: firstMessage.slice(0, 80) })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

function citations(evidence: Evidence[], text: string) {
  const used = new Set(citedRefs(text));
  return evidence
    .filter((e) => used.has(e.ref))
    .map((e) => ({ ref: e.ref, captureId: e.captureId, title: e.title, kind: e.kind, occurredAt: e.occurredAt, startMs: e.startMs, excerpt: e.excerpt.slice(0, 300), memoryId: e.memoryId ?? null, confirmed: e.confirmed ?? null }));
}

/**
 * The one entry point for "Ask ResolveX". Routes locally first:
 * simple reminders/tasks are created as proposals with no AI call, action
 * requests go to the planner, and questions get a grounded, cited answer.
 */
export const POST = route(async (request, ctx) => {
  const body = await parseJson(request, schema);
  const conversationId = await conversationFor(ctx, body.conversationId, body.message);
  const intent = classify(body.message, ctx.timezone);
  const hasScreen = Boolean(body.context.screenshot);
  let meetingTranscript: string | null = null;
  if (body.meetingCaptureId) {
    const { data: live } = await ctx.db
      .from("captures")
      .select("segments,content")
      .eq("workspace_id", ctx.workspaceId)
      .eq("id", body.meetingCaptureId)
      .maybeSingle();
    const segs = (live?.segments ?? []) as { speaker?: string | null; text: string }[];
    meetingTranscript = segs.length ? segs.slice(-120).map((s) => `${s.speaker ? `${s.speaker}: ` : ""}${s.text}`).join("\n") : live?.content || null;
  }
  const hasSelection = Boolean(body.context.selection?.trim()) || Boolean(meetingTranscript);

  await ctx.db.from("messages").insert({
    workspace_id: ctx.workspaceId,
    conversation_id: conversationId,
    role: "user",
    content: body.message,
    context: { selection: Boolean(body.context.selection), screen: hasScreen, app: body.context.appName ?? null },
  });

  const reply = async (content: string, extra: { citations?: unknown[]; planId?: string | null } = {}) => {
    const { data } = await ctx.db
      .from("messages")
      .insert({ workspace_id: ctx.workspaceId, conversation_id: conversationId, role: "assistant", content, citations: extra.citations ?? [], plan_id: extra.planId ?? null })
      .select("id,role,content,citations,plan_id,created_at")
      .single();
    await ctx.db.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId);
    return json({ conversationId, message: data, intent: intent.type });
  };

  // 1. Zero-AI paths: explicit reminder / task commands become proposals.
  if (!hasScreen && (intent.type === "reminder" || intent.type === "task")) {
    const { data: plan } = await ctx.db
      .from("action_plans")
      .insert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, instruction: body.message, summary: null })
      .select("id")
      .single();
    const when = intent.when;
    await ctx.db.from("actions").insert({
      workspace_id: ctx.workspaceId,
      user_id: ctx.userId,
      plan_id: plan!.id,
      kind: intent.type === "reminder" ? "create_reminder" : "create_task",
      title: intent.title,
      requires_approval: true,
      payload:
        intent.type === "reminder"
          ? { title: intent.title, when_text: when?.text ?? null, remind_at: when?.date.toISOString() ?? null, timezone: ctx.timezone }
          : { title: intent.title, due_text: when?.text ?? null, due_at: when?.date.toISOString() ?? null, due_has_time: when?.hasTime ?? false, timezone: ctx.timezone },
    });
    const whenText = when ? ` for ${formatInZone(when.date, ctx.timezone, intent.type === "reminder" || when.hasTime)}` : "";
    return reply(
      intent.type === "reminder"
        ? when
          ? `Ready to set a reminder to “${intent.title}”${whenText}. Approve it below.`
          : `Ready to set a reminder to “${intent.title}”. Pick a time below, then approve.`
        : `Ready to add the task “${intent.title}”${whenText}. Approve it below.`,
      { planId: plan!.id },
    );
  }

  // 2. Action requests → planner (one AI call, retrieval included). With
  //    on-screen context ("help me reply to this") we draft in place instead.
  if (!hasScreen && !hasSelection && intent.type === "plan") {
    await consume(ctx, "ai_requests", 1, "plan");
    try {
      const plan = await createPlan(ctx, body.message, { captureId: body.captureId });
      await track(ctx.db, { name: "plan_created", userId: ctx.userId, workspaceId: ctx.workspaceId });
      const missing = plan.missing.length ? `\n\nI couldn't find: ${plan.missing.join("; ")}.` : "";
      return reply(`${plan.understanding || "Here's the plan."}${missing}\n\nReview each step below. Nothing is sent or created until you approve it.`, { planId: plan.planId });
    } catch (error) {
      await refund(ctx, "ai_requests", 1);
      throw error;
    }
  }

  // 3. Questions: retrieve first. No evidence and no context → honest answer, no AI call.
  const evidence = body.useMemory ? await searchMemory(ctx, body.message, { limit: 8 }) : [];
  const hasContext = Boolean(body.context.selection?.trim() || hasScreen || meetingTranscript);
  if (!evidence.length && !hasContext && body.useMemory && intent.type === "question" && /\b(we|our|did|decide|discuss|said|meeting|told|promise|commit|last|yesterday|week)\b/i.test(body.message)) {
    return reply("I couldn't find anything about that in your memory yet. Capture a meeting, voice note or document about it and I'll be able to answer.");
  }

  const metric = hasScreen ? "context_requests" : "ai_requests";
  await consume(ctx, metric, 1, hasScreen ? "screen_context" : "assistant");
  try {
    const { data: history } = await ctx.db
      .from("messages")
      .select("role,content")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(8);
    const result = await answer({
      question: body.message,
      evidence,
      context: { ...body.context, meetingTranscript },
      history: ((history ?? []).slice(1).reverse() as { role: "user" | "assistant"; content: string }[]),
      timeZone: ctx.timezone,
      userName: ctx.fullName,
    });
    await recordCost(ctx, { feature: hasScreen ? "screen_context" : "assistant", model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, costUsd: result.costUsd ?? undefined });
    await track(ctx.db, { name: hasScreen ? "context_question" : "assistant_answered", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { sources: evidence.length } });
    if (!result.text) throw new HttpError(502, "The assistant returned an empty answer. Please try again.", "empty_answer");
    return reply(result.text, { citations: citations(evidence, result.text) });
  } catch (error) {
    await refund(ctx, metric, 1);
    throw error;
  }
});
