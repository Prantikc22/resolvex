import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { track, trackedEvents } from "@/lib/server/analytics";

const CLIENT_EVENTS = ["dictation_undone", "onboarding_completed", "time_saved_feedback", "smart_paste_used"] as const;

export const POST = route(async (request, ctx) => {
  const body = await parseJson(
    request,
    z.object({
      name: z.enum(CLIENT_EVENTS),
      properties: z.record(z.string(), z.union([z.string().max(80), z.number(), z.boolean(), z.null()])).optional(),
    }),
  );
  if (!(trackedEvents as readonly string[]).includes(body.name)) return json({ ok: false }, 400);
  await track(ctx.db, { name: body.name, userId: ctx.userId, workspaceId: ctx.workspaceId, properties: body.properties });
  return json({ ok: true });
});
