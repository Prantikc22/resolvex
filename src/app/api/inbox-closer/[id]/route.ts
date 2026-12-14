import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { track } from "@/lib/server/analytics";
import { draftReply } from "@/lib/inbox-closer/draft";

export const maxDuration = 60;

const schema = z.object({
  op: z.enum(["draft", "done", "snooze", "dismiss", "reopen"]),
  until: z.string().datetime().optional(),
});

export const PATCH = route<{ id: string }>(async (request, ctx, { id }) => {
  const body = await parseJson(request, schema);
  if (body.op === "draft") {
    const action = await draftReply(ctx, id);
    await track(ctx.db, { name: "inbox_draft", userId: ctx.userId, workspaceId: ctx.workspaceId });
    return json({ action });
  }
  const update =
    body.op === "snooze"
      ? { status: "snoozed", snoozed_until: body.until ?? new Date(Date.now() + 86_400_000).toISOString() }
      : { status: body.op === "reopen" ? "open" : body.op === "done" ? "done" : "dismissed", snoozed_until: null };
  const { data, error } = await ctx.db
    .from("inbox_items")
    .update({ ...update, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", ctx.userId)
    .eq("workspace_id", ctx.workspaceId)
    .select("id,status")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError(404, "That thread is no longer in Inbox Closer.", "not_found");
  return json({ item: data });
});
