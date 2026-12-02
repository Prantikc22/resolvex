import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { errorResponse, json, parseJson } from "@/lib/server/http";
import { hashToken } from "@/lib/server/context";
import { unseal } from "@/lib/server/crypto";

/** Step 3: the desktop app polls until the user approves, then receives its token once. */
export async function POST(request: Request) {
  try {
    const { code, pollSecret } = await parseJson(request, z.object({ code: z.string().max(12), pollSecret: z.string().max(100) }));
    const db = createAdminClient();
    const { data: link } = await db
      .from("device_link_codes")
      .select("*")
      .eq("code", code)
      .eq("poll_secret_hash", hashToken(pollSecret))
      .maybeSingle();
    if (!link) return json({ status: "invalid" }, 404);
    if (new Date(link.expires_at).getTime() < Date.now() && link.status === "pending") return json({ status: "expired" });
    if (link.status !== "approved" || !link.token_ciphertext) return json({ status: link.status });

    // Hand the token over exactly once.
    const { data: consumed } = await db
      .from("device_link_codes")
      .update({ status: "consumed", token_ciphertext: null })
      .eq("code", code)
      .eq("status", "approved")
      .select("code")
      .maybeSingle();
    if (!consumed) return json({ status: "consumed" });
    return json({ status: "approved", token: unseal(link.token_ciphertext), deviceId: link.device_id });
  } catch (error) {
    return errorResponse(error);
  }
}
