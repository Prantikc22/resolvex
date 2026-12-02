import crypto from "node:crypto";
import { z } from "zod";
import { json, parseJson, HttpError } from "@/lib/server/http";
import { DEVICE_TOKEN_PREFIX, hashToken, route } from "@/lib/server/context";
import { track } from "@/lib/server/analytics";
import { seal } from "@/lib/server/crypto";

/** Step 2: the signed-in user approves the code shown by their desktop app. */
export const POST = route(async (request, ctx) => {
  if (ctx.via !== "session") throw new HttpError(403, "Approve devices from the web app.", "forbidden");
  const { code } = await parseJson(request, z.object({ code: z.string().trim().toUpperCase().max(12) }));
  const { data: link } = await ctx.db.from("device_link_codes").select("*").eq("code", code).maybeSingle();
  if (!link || link.status !== "pending" || new Date(link.expires_at).getTime() < Date.now())
    throw new HttpError(404, "That code has expired or was already used. Start again from the desktop app.", "invalid_code");

  const token = `${DEVICE_TOKEN_PREFIX}${crypto.randomBytes(32).toString("base64url")}`;
  const { data: device, error } = await ctx.db
    .from("devices")
    .insert({
      workspace_id: ctx.workspaceId,
      user_id: ctx.userId,
      name: link.device_name,
      platform: link.platform,
      token_hash: hashToken(token),
    })
    .select("id")
    .single();
  if (error) throw error;
  // The raw token is held only until the desktop app collects it (minutes).
  const { error: linkError } = await ctx.db
    .from("device_link_codes")
    .update({ status: "approved", device_id: device.id, token_ciphertext: seal(token) })
    .eq("code", code)
    .eq("status", "pending");
  if (linkError) throw linkError;
  await track(ctx.db, { name: "desktop_linked", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { platform: link.platform } });
  return json({ ok: true, deviceName: link.device_name });
});
