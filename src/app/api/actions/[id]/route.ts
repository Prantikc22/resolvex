import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { audit, track } from "@/lib/server/analytics";
import { executeAction } from "@/lib/actions/execute";
import { parseWhen } from "@/lib/text/dates";

const schema = z.object({
  op: z.enum(["approve", "cancel", "edit", "retry"]),
  payload: z.record(z.string(), z.unknown()).optional(),
  /** Turn a prepared email draft into a send / Gmail draft. */
  deliver: z.object({ kind: z.enum(["send_email", "save_email_draft"]), provider: z.enum(["gmail", "outlook"]) }).optional(),
});

const EDITABLE: Record<string, string[]> = {
  draft_email: ["to", "to_name", "subject", "body"],
  send_email: ["to", "subject", "body"],
  save_email_draft: ["to", "subject", "body"],
  summarize: ["text"],
  draft_agenda: ["body"],
  draft_document: ["body"],
  create_reminder: ["title", "remind_at", "when_text"],
  create_task: ["title", "due_at", "due_text"],
  create_external_task: ["title", "due_text"],
  create_calendar_event: ["title", "start_at", "duration_minutes", "attendees", "start_text"],
  send_slack_message: ["channel", "text"],
  reply_email: ["body", "mode"],
};

export const GET = route<{ id: string }>(async (_request, ctx, { id }) => {
  const { data: action } = await ctx.db.from("actions").select("*").eq("workspace_id", ctx.workspaceId).eq("id", id).maybeSingle();
  if (!action) throw new HttpError(404, "Action not found.", "not_found");
  return json({ action });
});

export const PATCH = route<{ id: string }>(async (request, ctx, { id }) => {
  const body = await parseJson(request, schema);
  const { data: action } = await ctx.db
    .from("actions")
    .select("id,kind,title,status,payload,external")
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", id)
    .maybeSingle();
  if (!action) throw new HttpError(404, "Action not found.", "not_found");

  let payload = action.payload as Record<string, unknown>;
  let kind = action.kind as string;
  if (body.payload) {
    const allowed = EDITABLE[kind] ?? [];
    const patch = Object.fromEntries(Object.entries(body.payload).filter(([k]) => allowed.includes(k)));
    // Natural-language times typed by the user are resolved here.
    if (typeof patch.when_text === "string" && !patch.remind_at) patch.remind_at = parseWhen(patch.when_text, { timeZone: ctx.timezone })?.date.toISOString() ?? null;
    if (typeof patch.start_text === "string" && !patch.start_at) patch.start_at = parseWhen(patch.start_text, { timeZone: ctx.timezone })?.date.toISOString() ?? null;
    if (typeof patch.due_text === "string" && !patch.due_at) patch.due_at = parseWhen(patch.due_text, { timeZone: ctx.timezone })?.date.toISOString() ?? null;
    payload = { ...payload, ...patch };
  }

  if (body.op === "cancel") {
    if (["completed", "executing"].includes(action.status)) throw new HttpError(409, "This action already ran.", "already_ran");
    await ctx.db.from("actions").update({ status: "cancelled" }).eq("id", id);
    const itemId = (action.payload as Record<string, unknown>)?.inbox_item_id;
    if (action.kind === "reply_email" && typeof itemId === "string")
      await ctx.db.from("inbox_items").update({ status: "open", action_id: null }).eq("id", itemId).eq("user_id", ctx.userId);
    return json({ action: { ...action, status: "cancelled" } });
  }

  if (body.op === "edit") {
    if (!["proposed", "failed", "completed"].includes(action.status) || (action.status === "completed" && !kind.startsWith("draft") && kind !== "summarize"))
      throw new HttpError(409, "This action can no longer be edited.", "locked");
    const { data } = await ctx.db.from("actions").update({ payload }).eq("id", id).select("*").single();
    return json({ action: data });
  }

  // approve / retry
  if (body.deliver) {
    if (!["draft_email", "send_email", "save_email_draft"].includes(kind)) throw new HttpError(400, "Only emails can be delivered.", "invalid_action");
    kind = body.deliver.kind;
    payload = { ...payload, provider: body.deliver.provider };
  }
  const retryable = action.status === "failed" && body.op === "retry";
  const approvable = action.status === "proposed" || retryable || (body.deliver && action.status === "completed");
  if (!approvable) {
    if (action.status === "completed" || action.status === "executing") return json({ action });
    throw new HttpError(409, `This action is ${action.status}.`, "invalid_state");
  }
  const { error } = await ctx.db
    .from("actions")
    .update({
      kind,
      payload,
      status: "approved",
      external: action.external || kind === "send_email" || kind === "save_email_draft",
      approved_at: new Date().toISOString(),
      approved_by: ctx.userId,
      result: null,
      error: null,
    })
    .eq("id", id);
  if (error) throw error;
  await audit(ctx.db, { workspaceId: ctx.workspaceId, userId: ctx.userId, action: "action.approved", target: id, metadata: { kind } });
  await track(ctx.db, { name: "action_approved", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { kind } });
  const result = await executeAction(ctx, id);
  const { data: fresh } = await ctx.db.from("actions").select("*").eq("id", id).single();
  return json({ action: fresh, result });
});
