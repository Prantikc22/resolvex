import "server-only";
import { executeTool } from "@/lib/integrations/composio";
import { HttpError } from "@/lib/server/http";
import type { RequestContext } from "@/lib/server/context";
import { consume, refund } from "@/lib/server/usage";
import { audit, track } from "@/lib/server/analytics";

type ActionRow = {
  id: string;
  kind: string;
  title: string;
  status: string;
  payload: Record<string, unknown>;
  idempotency_key: string;
  source_capture_id: string | null;
  external: boolean;
  result: Record<string, unknown> | null;
};

function str(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function addMinutes(iso: string, minutes: number) {
  return new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();
}

/** Local wall-clock "YYYY-MM-DDTHH:mm:ss" in the given zone (for calendar APIs). */
function wallClock(iso: string, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(iso));
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}:${g("second")}`;
}

async function connected(ctx: RequestContext, toolkits: string[]) {
  const { data } = await ctx.db
    .from("integrations")
    .select("toolkit")
    .eq("workspace_id", ctx.workspaceId)
    .eq("user_id", ctx.userId)
    .eq("status", "active")
    .in("toolkit", toolkits);
  return (data ?? []).map((r) => r.toolkit as string);
}

async function run(ctx: RequestContext, action: ActionRow): Promise<Record<string, unknown>> {
  const p = action.payload;
  switch (action.kind) {
    case "create_task": {
      const title = str(p.title) ?? action.title;
      const { data, error } = await ctx.db
        .from("tasks")
        .upsert(
          {
            workspace_id: ctx.workspaceId,
            user_id: ctx.userId,
            title,
            status: "open",
            due_at: str(p.due_at),
            due_has_time: Boolean(p.due_has_time),
            timezone: str(p.timezone) ?? ctx.timezone,
            source_capture_id: action.source_capture_id,
            origin: "action",
            dedupe_key: `action:${action.id}`,
          },
          { onConflict: "workspace_id,dedupe_key" },
        )
        .select("id")
        .single();
      if (error) throw error;
      return { state: "created", task_id: data.id };
    }
    case "create_reminder": {
      const remindAt = str(p.remind_at);
      if (!remindAt) throw new HttpError(400, "Pick a date and time for this reminder first.", "needs_time");
      const { data: existing } = await ctx.db
        .from("reminders")
        .select("id")
        .eq("workspace_id", ctx.workspaceId)
        .eq("delivery->>action_id", action.id)
        .maybeSingle();
      if (existing) return { state: "created", reminder_id: existing.id };
      const { data, error } = await ctx.db
        .from("reminders")
        .insert({
          workspace_id: ctx.workspaceId,
          user_id: ctx.userId,
          title: str(p.title) ?? action.title,
          remind_at: remindAt,
          timezone: str(p.timezone) ?? ctx.timezone,
          source_capture_id: action.source_capture_id,
          delivery: { action_id: action.id },
        })
        .select("id")
        .single();
      if (error) throw error;
      return { state: "created", reminder_id: data.id, remind_at: remindAt };
    }
    case "send_email":
    case "save_email_draft": {
      const provider = str(p.provider) ?? "gmail";
      const to = str(p.to);
      const subject = str(p.subject) ?? "";
      const body = str(p.body);
      if (!body) throw new HttpError(400, "The email is empty.", "invalid_action");
      if (action.kind === "send_email" && (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)))
        throw new HttpError(400, "Add a valid recipient email address before sending.", "needs_recipient");
      if (!(await connected(ctx, [provider])).length)
        throw new HttpError(409, `Connect ${provider === "outlook" ? "Outlook" : "Gmail"} in Integrations first.`, "not_connected");
      if (provider === "outlook") {
        if (action.kind === "save_email_draft") throw new HttpError(400, "Saving drafts is available for Gmail only.", "unsupported");
        const data = await executeTool({
          workspaceId: ctx.workspaceId,
          userId: ctx.userId,
          toolkit: "outlook",
          tool: "OUTLOOK_SEND_EMAIL",
          arguments: { to, subject, body, is_html: false, save_to_sent_items: true },
        });
        return { state: "sent", provider, to, response: summarise(data) };
      }
      const data = await executeTool({
        workspaceId: ctx.workspaceId,
        userId: ctx.userId,
        toolkit: "gmail",
        tool: action.kind === "send_email" ? "GMAIL_SEND_EMAIL" : "GMAIL_CREATE_EMAIL_DRAFT",
        arguments: { recipient_email: to ?? undefined, subject, body, is_html: false },
      });
      return { state: action.kind === "send_email" ? "sent" : "draft_saved", provider, to, response: summarise(data) };
    }
    case "reply_email": {
      const provider = str(p.provider) === "outlook" ? "outlook" : "gmail";
      const body = str(p.body);
      const threadId = str(p.thread_id);
      if (!body) throw new HttpError(400, "The reply is empty.", "invalid_action");
      if (/\[[^\]]{2,60}\]/.test(body)) throw new HttpError(400, "Fill in the [bracketed] parts of the reply before sending.", "invalid_action");
      if (!threadId) throw new HttpError(400, "This reply has lost its email thread.", "invalid_action");
      if (!(await connected(ctx, [provider])).length)
        throw new HttpError(409, `Connect ${provider === "outlook" ? "Outlook" : "Gmail"} in Integrations first.`, "not_connected");
      const asDraft = p.mode === "draft";
      let data: Record<string, unknown>;
      if (provider === "outlook") {
        if (asDraft) throw new HttpError(400, "Saving reply drafts is available for Gmail only.", "unsupported");
        const messageId = str(p.message_id);
        if (!messageId) throw new HttpError(400, "This reply has lost its email.", "invalid_action");
        data = await executeTool({ workspaceId: ctx.workspaceId, userId: ctx.userId, toolkit: "outlook", tool: "OUTLOOK_REPLY_EMAIL", arguments: { message_id: messageId, comment: body, is_html: false } });
      } else {
        const to = str(p.to);
        data = await executeTool({
          workspaceId: ctx.workspaceId,
          userId: ctx.userId,
          toolkit: "gmail",
          tool: asDraft ? "GMAIL_CREATE_EMAIL_DRAFT" : "GMAIL_REPLY_TO_THREAD",
          arguments: asDraft
            ? { thread_id: threadId, recipient_email: to ?? undefined, subject: str(p.subject) ?? "", body, is_html: false, timezone: ctx.timezone }
            : { thread_id: threadId, recipient_email: to ?? undefined, message_body: body, is_html: false, timezone: ctx.timezone },
        });
      }
      const itemId = str(p.inbox_item_id);
      if (itemId && !asDraft) await ctx.db.from("inbox_items").update({ status: "done", updated_at: new Date().toISOString() }).eq("id", itemId).eq("user_id", ctx.userId);
      return { state: asDraft ? "draft_saved" : "sent", provider, response: summarise(data) };
    }
    case "create_calendar_event": {
      const start = str(p.start_at);
      if (!start) throw new HttpError(400, "Pick a start date and time for this event first.", "needs_time");
      const minutes = Number(p.duration_minutes ?? 30);
      const timeZone = str(p.timezone) ?? ctx.timezone;
      const attendees = Array.isArray(p.attendees) ? (p.attendees as string[]) : [];
      const [provider] = await connected(ctx, [str(p.provider) ?? "googlecalendar", "googlecalendar", "outlook"]);
      if (!provider) throw new HttpError(409, "Connect Google Calendar or Outlook in Integrations first.", "not_connected");
      if (provider === "outlook") {
        const data = await executeTool({
          workspaceId: ctx.workspaceId,
          userId: ctx.userId,
          toolkit: "outlook",
          tool: "OUTLOOK_CALENDAR_CREATE_EVENT",
          arguments: {
            subject: str(p.title) ?? action.title,
            start_datetime: wallClock(start, timeZone),
            end_datetime: wallClock(addMinutes(start, minutes), timeZone),
            time_zone: timeZone,
            attendees_info: attendees.map((email) => ({ email })),
          },
        });
        return { state: "created", provider, response: summarise(data) };
      }
      const data = await executeTool({
        workspaceId: ctx.workspaceId,
        userId: ctx.userId,
        toolkit: "googlecalendar",
        tool: "GOOGLECALENDAR_CREATE_EVENT",
        arguments: {
          summary: str(p.title) ?? action.title,
          start_datetime: wallClock(start, timeZone),
          timezone: timeZone,
          event_duration_hour: Math.floor(minutes / 60),
          event_duration_minutes: minutes % 60,
          attendees,
          send_updates: attendees.length > 0,
        },
      });
      return { state: "created", provider: "googlecalendar", response: summarise(data) };
    }
    case "send_slack_message": {
      const channel = str(p.channel);
      const text = str(p.text);
      if (!channel || !text) throw new HttpError(400, "Add a channel and a message first.", "invalid_action");
      if (!(await connected(ctx, ["slack"])).length) throw new HttpError(409, "Connect Slack in Integrations first.", "not_connected");
      const data = await executeTool({
        workspaceId: ctx.workspaceId,
        userId: ctx.userId,
        toolkit: "slack",
        tool: "SLACK_SEND_MESSAGE",
        arguments: { channel: channel.replace(/^#/, ""), markdown_text: text },
      });
      return { state: "sent", provider: "slack", channel, response: summarise(data) };
    }
    case "create_external_task": {
      if (!(await connected(ctx, ["todoist"])).length) throw new HttpError(409, "Connect Todoist in Integrations first.", "not_connected");
      const data = await executeTool({
        workspaceId: ctx.workspaceId,
        userId: ctx.userId,
        toolkit: "todoist",
        tool: "TODOIST_CREATE_TASK",
        arguments: { content: str(p.title) ?? action.title, ...(str(p.due_text) ? { due_string: str(p.due_text) } : {}) },
      });
      return { state: "created", provider: "todoist", response: summarise(data) };
    }
    default:
      throw new HttpError(400, "This step has nothing to execute.", "not_executable");
  }
}

/** Keep only identifiers from provider responses, never message bodies. */
function summarise(data: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data ?? {})) {
    if (/(^id$|_id$|Id$|link|url|threadId|htmlLink|ts)/.test(k) && (typeof v === "string" || typeof v === "number")) out[k] = v;
    if (k === "response_data" && v && typeof v === "object") Object.assign(out, summarise(v as Record<string, unknown>));
  }
  return out;
}

/**
 * Executes an approved action exactly once. The status transition
 * approved → executing is a conditional update, so concurrent clicks or
 * retries cannot run the same action twice.
 */
export async function executeAction(ctx: RequestContext, actionId: string) {
  const { data: claimed } = await ctx.db
    .from("actions")
    .update({ status: "executing", started_at: new Date().toISOString(), error: null })
    .eq("id", actionId)
    .eq("workspace_id", ctx.workspaceId)
    .eq("status", "approved")
    .select("id,kind,title,status,payload,idempotency_key,source_capture_id,external,result")
    .maybeSingle();

  if (!claimed) {
    const { data: current } = await ctx.db
      .from("actions")
      .select("id,status,result,error")
      .eq("id", actionId)
      .eq("workspace_id", ctx.workspaceId)
      .maybeSingle();
    if (!current) throw new HttpError(404, "Action not found.", "not_found");
    if (current.status === "completed" || current.status === "executing") return current;
    throw new HttpError(409, "Approve this action before running it.", "not_approved");
  }

  const action = claimed as ActionRow;
  try {
    await consume(ctx, "actions", 1, action.kind);
  } catch (error) {
    await ctx.db.from("actions").update({ status: "approved", started_at: null }).eq("id", action.id);
    throw error;
  }

  try {
    const result = await run(ctx, action);
    const { data } = await ctx.db
      .from("actions")
      .update({ status: "completed", result, completed_at: new Date().toISOString() })
      .eq("id", action.id)
      .select("id,status,result,error")
      .single();
    await audit(ctx.db, { workspaceId: ctx.workspaceId, userId: ctx.userId, action: `action.${action.kind}`, target: action.id, metadata: { external: action.external } });
    await track(ctx.db, { name: "action_completed", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { kind: action.kind } });
    return data;
  } catch (error) {
    const message =
      error instanceof HttpError
        ? error.message
        : action.external || action.kind === "send_email" || action.kind === "reply_email"
          ? "The app did not confirm this action. It may or may not have gone through — check the app before retrying."
          : "This action failed. Nothing was changed.";
    const needsInput = error instanceof HttpError && ["needs_time", "needs_recipient", "not_connected", "invalid_action"].includes(error.code ?? "");
    // Only successful actions count toward the allowance.
    await refund(ctx, "actions", 1);
    const { data } = await ctx.db
      .from("actions")
      .update({
        // Fixable input problems go back to "proposed" so the user can edit.
        status: needsInput ? "proposed" : "failed",
        error: message,
        approved_at: needsInput ? null : undefined,
      })
      .eq("id", action.id)
      .select("id,status,result,error")
      .single();
    await track(ctx.db, { name: "action_failed", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { kind: action.kind } });
    if (!(error instanceof HttpError)) console.error("[action]", action.kind, (error as Error).message);
    return data;
  }
}
