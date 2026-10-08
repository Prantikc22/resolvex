import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isPlatformHost } from "@/lib/help-center/hosts";

export async function proxy(request: NextRequest) {
  if (
    request.nextUrl.pathname === "/" &&
    request.nextUrl.searchParams.has("code")
  ) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    callbackUrl.searchParams.set("next", "/app");
    return NextResponse.redirect(callbackUrl);
  }

  // A customer's verified help-center domain serves their help center at "/".
  if (
    request.nextUrl.pathname === "/" &&
    !isPlatformHost(request.headers.get("host") ?? "")
  ) {
    const target = request.nextUrl.clone();
    target.pathname = "/hc-domain";
    return NextResponse.rewrite(target);
  }

  let response = NextResponse.next({ request });
  // Visitors without a Supabase session have nothing to refresh.
  if (!request.cookies.getAll().some(({ name }) => name.startsWith("sb-")))
    return response;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return response;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookies) {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookies.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
