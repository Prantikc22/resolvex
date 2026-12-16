import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { claimLicense, PENDING_COOKIE, readPending, siteOrigin } from "@/lib/appsumo";
import { requireContext } from "@/lib/server/context";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** Attaches the license from the redeem cookie to the signed-in user's workspace. */
export async function POST(request: Request) {
  const origin = siteOrigin();
  const jar = await cookies();
  const licenseKey = readPending(jar.get(PENDING_COOKIE)?.value);
  if (!licenseKey) return NextResponse.redirect(`${origin}/appsumo?error=expired`, 303);
  let ctx;
  try {
    ctx = await requireContext(request);
  } catch {
    return NextResponse.redirect(`${origin}/login?next=${encodeURIComponent("/appsumo")}`, 303);
  }
  try {
    const result = await claimLicense(createAdminClient(), licenseKey, ctx.userId, ctx.workspaceId);
    if (!result.ok) return NextResponse.redirect(`${origin}/appsumo?error=${result.reason}`, 303);
  } catch (error) {
    console.error("[appsumo] claim failed", (error as Error).message);
    return NextResponse.redirect(`${origin}/appsumo?error=claim`, 303);
  }
  const res = NextResponse.redirect(`${origin}/onboarding?appsumo=1`, 303);
  res.cookies.delete(PENDING_COOKIE);
  return res;
}
