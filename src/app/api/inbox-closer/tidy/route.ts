import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { track } from "@/lib/server/analytics";
import { requireInboxCloser } from "@/lib/inbox-closer/gate";
import { previewTidy, sortGroup, unsubscribe } from "@/lib/inbox-closer/tidy";
import { GROUP_KEYS, type GroupKey } from "@/lib/inbox-closer/tidy-rules";
import { INBOX_CLOSER } from "@/lib/inbox-closer/policy";

export const maxDuration = 60;

const provider = z.enum(["gmail", "outlook"]);
const messageId = z.string().min(1).max(400);
const schema = z.discriminatedUnion("op", [
  z.object({ op: z.literal("preview") }),
  z.object({
    op: z.enum(["sort", "undo"]),
    provider,
    group: z.enum(GROUP_KEYS as [GroupKey, ...GroupKey[]]),
    ids: z.array(messageId).min(1).max(INBOX_CLOSER.tidyMessages),
    archive: z.boolean().default(false),
  }),
  z.object({
    op: z.literal("unsubscribe"),
    provider,
    sender: z.string().email().max(320).transform((s) => s.toLowerCase()),
    messageId,
    archiveIds: z.array(messageId).max(INBOX_CLOSER.tidyMessages).default([]),
    sendEmail: z.boolean().default(false),
  }),
]);

export const POST = route(async (request, ctx) => {
  requireInboxCloser(ctx.plan);
  const body = await parseJson(request, schema);
  if (body.op === "preview") return json(await previewTidy(ctx));
  if (body.op === "unsubscribe") {
    const result = await unsubscribe(ctx, body);
    await track(ctx.db, { name: "inbox_unsubscribe", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { status: result.status } });
    return json(result);
  }
  const result = await sortGroup(ctx, { ...body, undo: body.op === "undo" });
  await track(ctx.db, { name: `inbox_${body.op}`, userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { group: body.group, count: result.changed } });
  return json(result);
});
