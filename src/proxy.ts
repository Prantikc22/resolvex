import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAndroidAppReferrer, STORE_APP_COOKIE } from "@/lib/storeApp";
import { isRetired, RETIRED_HTML } from "@/lib/retired";
import { SELF_HOSTED } from "@/lib/self-host";

// Inside the Google Play app, purchases must go through Play Billing, so web checkout is unavailable there.
const STORE_BLOCKED_API = ["/api/billing/checkout", "/api/billing/create-order", "/api/billing/lifetime", "/api/billing/portal"];

/** Refreshes the Supabase session cookie and guards the workspace. */
export async function proxy(request: NextRequest) {
  if (isRetired(request.nextUrl.pathname)) return new NextResponse(RETIRED_HTML, { status: 410, headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } });
  const fromAndroidApp = isAndroidAppReferrer(request.headers.get("referer"));
  const storeApp = fromAndroidApp || request.cookies.get(STORE_APP_COOKIE)?.value === "android";
  const finish = (res: NextResponse) => {
    if (fromAndroidApp) res.cookies.set(STORE_APP_COOKIE, "android", { path: "/", maxAge: 31536000, sameSite: "lax", secure: true });
    return res;
  };
  if (storeApp) {
    const path = request.nextUrl.pathname;
    if (STORE_BLOCKED_API.some((p) => path === p || path.startsWith(`${p}/`))) {
      return NextResponse.json({ error: "Plans can't be bought or changed in the Android app." }, { status: 403 });
    }
    if (path === "/pricing" || path.startsWith("/pricing/")) {
      const plan = request.nextUrl.clone();
      plan.pathname = "/app/billing";
      plan.search = "";
      return finish(NextResponse.redirect(plan));
    }
  }

  // Self-hosted installs skip the marketing site and the plans.
  if (SELF_HOSTED) {
    const path = request.nextUrl.pathname;
    if ((path === "/" && !request.nextUrl.searchParams.has("code")) || path === "/pricing" || path === "/app/billing") {
      const app = request.nextUrl.clone();
      app.pathname = "/app";
      app.search = "";
      return finish(NextResponse.redirect(app));
    }
  }

  // OAuth providers sometimes return to the site root with ?code=.
  if (request.nextUrl.pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const callback = request.nextUrl.clone();
    callback.pathname = "/auth/callback";
    callback.searchParams.set("next", "/app");
    return finish(NextResponse.redirect(callback));
  }

  let response = NextResponse.next({ request });
  const hasSession = request.cookies.getAll().some(({ name }) => name.startsWith("sb-"));
  const protectedPath = ["/app", "/onboarding", "/link"].some((p) => request.nextUrl.pathname === p || request.nextUrl.pathname.startsWith(`${p}/`));
  if (!hasSession) {
    if (protectedPath) {
      const login = request.nextUrl.clone();
      login.pathname = "/login";
      login.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`;
      return finish(NextResponse.redirect(login));
    }
    return finish(response);
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return finish(response);

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies) {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user && protectedPath) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.search = `?next=${encodeURIComponent(request.nextUrl.pathname + request.nextUrl.search)}`;
    return finish(NextResponse.redirect(login));
  }
  return finish(response);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|api/billing/webhook|api/cron|favicon.ico|logos/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2?)$).*)"],
};
