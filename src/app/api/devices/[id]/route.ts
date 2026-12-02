import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const DELETE = route<{ id: string }>(async (_request, ctx, { id }) => {
  await ctx.db.from("devices").update({ revoked_at: new Date().toISOString() }).eq("id", id).eq("user_id", ctx.userId);
  return json({ ok: true });
});
