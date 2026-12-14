import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { parseWhen, stripWhen } from "@/lib/text/dates";
import { emit } from "@/lib/linked/webhooks";

export const GET = route(async (request, ctx) => {
  const status = new URL(request.url).searchParams.get("status") ?? "open,suggested";
  const { data, error } = await ctx.db
    .from("tasks")
    .select("id,title,notes,status,priority,due_at,due_has_time,timezone,owner_name,is_commitment,source_capture_id,source_quote,origin,completed_at,created_at,captures(title,kind,occurred_at)")
    .eq("workspace_id", ctx.workspaceId)
    .in("status", status.split(","))
    .order("due_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(300);
  if (error) throw error;
  return json({ tasks: data ?? [] });
});

const schema = z.object({
  title: z.string().trim().min(1).max(500),
  notes: z.string().max(5000).optional(),
  dueAt: z.string().datetime().nullable().optional(),
  priority: z.enum(["low", "normal", "high"]).optional(),
  isCommitment: z.boolean().optional(),
  /** Parse "call Sam friday 3pm" locally. */
  parseDates: z.boolean().optional(),
});

export const POST = route(async (request, ctx) => {
  const body = await parseJson(request, schema);
  let title = body.title;
  let dueAt = body.dueAt ?? null;
  let hasTime = false;
  if (body.parseDates && !dueAt) {
    const when = parseWhen(title, { timeZone: ctx.timezone });
    if (when) {
      title = stripWhen(title, when) || title;
      dueAt = when.date.toISOString();
      hasTime = when.hasTime;
    }
  }
  const { data, error } = await ctx.db
    .from("tasks")
    .insert({
      workspace_id: ctx.workspaceId,
      user_id: ctx.userId,
      title,
      notes: body.notes ?? null,
      due_at: dueAt,
      due_has_time: hasTime,
      timezone: ctx.timezone,
      priority: body.priority ?? "normal",
      is_commitment: body.isCommitment ?? false,
      origin: "user",
    })
    .select("*")
    .single();
  if (error) throw error;
  await emit(ctx.db, ctx, "task.created", { id: data.id, title: data.title, due_at: data.due_at, is_commitment: data.is_commitment, source: ctx.via === "session" ? "app" : "api" });
  return json({ task: data }, 201);
});
