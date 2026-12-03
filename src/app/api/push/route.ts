import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { sendPushToUser, vapidPublicKey } from "@/lib/server/push";

/** Public VAPID key, and whether this browser's subscription is registered. */
export const GET = route(async (request, ctx) => {
  const endpoint = new URL(request.url).searchParams.get("endpoint");
  let subscribed = false;
  if (endpoint) {
    const { data } = await ctx.db.from("push_subscriptions").select("id").eq("user_id", ctx.userId).eq("endpoint", endpoint).maybeSingle();
    subscribed = Boolean(data);
  }
  return json({ publicKey: vapidPublicKey(), subscribed });
});

const subscribeSchema = z.object({
  endpoint: z.string().url().max(2000),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
  test: z.boolean().optional(),
});

export const POST = route(async (request, ctx) => {
  if (!vapidPublicKey()) throw new HttpError(503, "Push notifications aren't set up on this server yet.", "push_unconfigured");
  const body = await parseJson(request, subscribeSchema);
  if (!body.endpoint.startsWith("https://")) throw new HttpError(400, "Invalid push endpoint.", "invalid_endpoint");
  const { error } = await ctx.db.from("push_subscriptions").upsert(
    {
      user_id: ctx.userId,
      endpoint: body.endpoint,
      p256dh: body.keys.p256dh,
      auth: body.keys.auth,
      user_agent: request.headers.get("user-agent")?.slice(0, 300) ?? null,
      failures: 0,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" },
  );
  if (error) throw error;
  if (body.test) {
    await sendPushToUser(ctx.db, ctx.userId, { title: "Reminders are on", body: "ResolveX will notify you here, even when the app is closed.", tag: "push-test", url: "/app/tasks?tab=reminders" });
  }
  return json({ ok: true }, 201);
});

export const DELETE = route(async (request, ctx) => {
  const body = await parseJson(request, z.object({ endpoint: z.string().max(2000) }));
  await ctx.db.from("push_subscriptions").delete().eq("user_id", ctx.userId).eq("endpoint", body.endpoint);
  return json({ ok: true });
});
