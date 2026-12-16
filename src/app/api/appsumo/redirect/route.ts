import { NextResponse } from "next/server";
import { licenseFromCode, PENDING_COOKIE, signPending, siteOrigin } from "@/lib/appsumo";

export const dynamic = "force-dynamic";

/**
 * AppSumo's OAuth redirect. With ?code it swaps the code for the buyer's
 * license key, keeps it in a short-lived signed cookie and sends the buyer to
 * /appsumo to sign in or create an account. Without a code it simply answers
 * 200, which is what AppSumo's URL check expects.
 */
export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  if (!code) {
    return new NextResponse("ResolveX: AppSumo redemption endpoint. Activate your deal from your AppSumo account.", {
      status: 200,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }
  try {
    const { licenseKey } = await licenseFromCode(code);
    const res = NextResponse.redirect(`${siteOrigin()}/appsumo`, 303);
    res.cookies.set(PENDING_COOKIE, signPending(licenseKey), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 24 * 60 * 60 });
    return res;
  } catch (error) {
    console.error("[appsumo] redeem failed", (error as Error).message);
    return NextResponse.redirect(`${siteOrigin()}/appsumo?error=redeem`, 303);
  }
}
