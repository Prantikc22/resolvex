import crypto from "node:crypto";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { errorResponse, json, parseJson } from "@/lib/server/http";
import { hashToken } from "@/lib/server/context";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function userCode() {
  const bytes = crypto.randomBytes(8);
  const chars = [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join("");
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}`;
}

/**
 * Step 1 of desktop sign-in (device authorization flow). The desktop app gets
 * a short code and a private poll secret, then opens /link?code=... in the
 * browser, where the signed-in user approves it.
 */
export async function POST(request: Request) {
  try {
    const body = await parseJson(
      request,
      z.object({ deviceName: z.string().trim().min(1).max(80), platform: z.enum(["macos", "windows", "linux", "ios"]) }),
    );
    const pollSecret = crypto.randomBytes(32).toString("base64url");
    const code = userCode();
    const { error } = await createAdminClient()
      .from("device_link_codes")
      .insert({
        code,
        poll_secret_hash: hashToken(pollSecret),
        device_name: body.deviceName,
        platform: body.platform,
        expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
      });
    if (error) throw error;
    return json({ code, pollSecret, expiresIn: 600, interval: 2 });
  } catch (error) {
    return errorResponse(error);
  }
}
