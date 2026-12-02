import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { parseWhen, stripWhen } from "@/lib/text/dates";

export const GET = route(async (request, ctx) => {
  const status = new URL(request.url).searchParams.get("status") ?? "scheduled";
  const { data } = await ctx.db
    .from("reminders")
    .select("id,title,remind_at,timezone,status,delivered_at,task_id,source_capture_id,created_at")
    .eq("workspace_id", ctx.workspaceId)
    .in("status", status.split(","))
    .order("remind_at")
    .limit(200);
  return json({ reminders: data ?? [] });
});

const schema = z.object({
  title: z.string().trim().min(1).max(300),
  remindAt: z.string().datetime().optional(),
  /** Natural language, resolved locally in the user's time zone. */
  when: z.string().max(200).optional(),
  taskId: z.string().uuid().optional(),
});

export const POST = route(async (request, ctx) => {
  const body = await parseJson(request, schema);
  let title = body.title;
  let remindAt = body.remindAt;
  if (!remindAt) {
    const parsed = parseWhen(body.when ?? body.title, { timeZone: ctx.timezone });
    if (!parsed) throw new HttpError(400, "When should we remind you? Try “tomorrow 9am” or “Friday”.", "needs_time");
    remindAt = parsed.date.toISOString();
    if (!body.when) title = stripWhen(title, parsed) || title;
  }
  if (new Date(remindAt).getTime() < Date.now() - 60_000) throw new HttpError(400, "That time is in the past.", "past_time");
  const { data, error } = await ctx.db
    .from("reminders")
    .insert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, title, remind_at: remindAt, timezone: ctx.timezone, task_id: body.taskId ?? null })
    .select("*")
    .single();
  if (error) throw error;
  return json({ reminder: data }, 201);
});
