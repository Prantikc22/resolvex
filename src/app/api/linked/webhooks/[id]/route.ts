import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { deliver } from "@/lib/linked/webhooks";

async function own(ctx: Parameters<Parameters<typeof route>[0]>[1], id: string) {
  const { data } = await ctx.db.from("webhooks").select("id,url,secret,failures").eq("id", id).eq("user_id", ctx.userId).maybeSingle();
  if (!data) throw new HttpError(404, "Webhook not found.", "not_found");
  return data;
}

/** op "test" sends a sample event; op "toggle" turns it on or off. */
export const POST = route<{ id: string }>(async (request, ctx, { id }) => {
  const { op, enabled } = await parseJson(request, z.object({ op: z.enum(["test", "toggle"]), enabled: z.boolean().optional() }));
  const hook = await own(ctx, id);
  if (op === "toggle") {
    await ctx.db.from("webhooks").update({ enabled: enabled ?? true, ...(enabled ? { failures: 0 } : {}) }).eq("id", id);
    return json({ ok: true });
  }
  const result = await deliver(ctx.db, hook, "test", { message: "Hello from ResolveX. Your webhook works.", sample: { title: "Send Dana the pricing deck", due_at: new Date(Date.now() + 86_400_000).toISOString() } });
  return json(result);
});

export const DELETE = route<{ id: string }>(async (_request, ctx, { id }) => {
  await own(ctx, id);
  await ctx.db.from("webhooks").delete().eq("id", id);
  return json({ ok: true });
});
