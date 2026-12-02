import crypto from "node:crypto";
import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { DEVICE_TOKEN_PREFIX, hashToken, route } from "@/lib/server/context";
import { audit } from "@/lib/server/analytics";

/**
 * Personal access token for AI tools (MCP clients such as Claude Code or
 * Cursor). Shown once; stored only as a hash; revocable under Devices.
 */
export const POST = route(async (request, ctx) => {
  if (ctx.via !== "session") throw new HttpError(403, "Create tokens from the web app.", "forbidden");
  const { name } = await parseJson(request, z.object({ name: z.string().trim().min(1).max(60) }));
  const token = `${DEVICE_TOKEN_PREFIX}${crypto.randomBytes(32).toString("base64url")}`;
  const { data, error } = await ctx.db
    .from("devices")
    .insert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, name, platform: "mcp", token_hash: hashToken(token) })
    .select("id,name,platform,created_at")
    .single();
  if (error) throw error;
  await audit(ctx.db, { workspaceId: ctx.workspaceId, userId: ctx.userId, action: "token.created", target: data.id, metadata: { name } });
  return json({ token, device: data }, 201);
});
