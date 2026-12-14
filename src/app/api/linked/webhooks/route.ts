import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { isPaid } from "@/lib/inbox-closer/policy";
import { track } from "@/lib/server/analytics";
import { assertPublicUrl, newSecret, WEBHOOK_EVENTS, type WebhookEvent } from "@/lib/linked/webhooks";

const PUBLIC = "id,url,description,events,enabled,last_status,last_error,last_delivery_at,failures,created_at";
const EVENTS = Object.keys(WEBHOOK_EVENTS) as [WebhookEvent, ...WebhookEvent[]];

export const GET = route(async (_request, ctx) => {
  const { data } = await ctx.db.from("webhooks").select(PUBLIC).eq("user_id", ctx.userId).eq("workspace_id", ctx.workspaceId).order("created_at");
  return json({ webhooks: data ?? [], events: WEBHOOK_EVENTS });
});

export const POST = route(async (request, ctx) => {
  const body = await parseJson(request, z.object({ url: z.string().trim().max(500), description: z.string().trim().max(80).optional(), events: z.array(z.enum(EVENTS)).min(1) }));
  if (!isPaid(ctx.plan)) throw new HttpError(402, "Webhooks are part of Pro. Upgrade to send events to Zapier, Make or n8n.", "upgrade_required");
  const url = assertPublicUrl(body.url);
  const { count } = await ctx.db.from("webhooks").select("id", { count: "exact", head: true }).eq("user_id", ctx.userId);
  if ((count ?? 0) >= 10) throw new HttpError(400, "You can have up to 10 webhooks.", "limit");
  const secret = newSecret();
  const { data, error } = await ctx.db
    .from("webhooks")
    .insert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, url, description: body.description || null, events: body.events, secret })
    .select(PUBLIC)
    .single();
  if (error) throw error;
  await track(ctx.db, { name: "webhook_created", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { events: body.events.length } });
  return json({ webhook: data, secret }, 201);
});
