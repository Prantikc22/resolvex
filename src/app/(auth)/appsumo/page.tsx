import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { PENDING_COOKIE, readPending } from "@/lib/appsumo";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Redeem your AppSumo deal · ResolveX", robots: { index: false } };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  redeem: "AppSumo didn't hand over your license. Go back to AppSumo and press Activate again.",
  expired: "This redemption link has expired. Go back to AppSumo and press Activate again.",
  claimed: "This license is already attached to another ResolveX account. Sign in to that account, or email hello@resolutex.com.",
  missing: "We couldn't find that license yet. Wait a minute, then press Activate on AppSumo again.",
  claim: "Something went wrong attaching your license. Please try again, or email hello@resolutex.com.",
};

const primary = "inline-flex h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-[15px] font-medium text-paper transition-colors hover:bg-ink-2";
const secondary = "inline-flex h-12 w-full items-center justify-center rounded-full border border-line px-6 text-[15px] font-medium text-ink transition-colors hover:bg-paper-2";

export default async function AppsumoRedeemPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const pending = readPending((await cookies()).get(PENDING_COOKIE)?.value);
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email ?? null;
  const next = encodeURIComponent("/appsumo");

  return (
    <div>
      <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted">AppSumo deal</p>
      <h1 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-[-0.04em]">
        {pending ? "Your ResolveX license is ready." : "Redeem your AppSumo deal"}
      </h1>
      {error && ERRORS[error] && <p className="mt-5 rounded-xl border border-brick/30 bg-brick/5 p-4 text-[14px] text-brick" role="alert">{ERRORS[error]}</p>}

      {!pending ? (
        <div className="mt-5 space-y-3 text-[15px] leading-relaxed text-ink-2">
          <p>Open your AppSumo account, go to <strong>Products</strong>, find ResolveX and press <strong>Activate</strong>. AppSumo brings you back here with your license.</p>
          <p className="text-[13.5px] text-muted">Already redeemed? <Link href="/login" className="text-ink underline">Sign in to ResolveX</Link>.</p>
        </div>
      ) : email ? (
        <div className="mt-5">
          <p className="text-[15px] leading-relaxed text-ink-2">
            Attach it to the ResolveX account <strong className="text-ink">{email}</strong>. Your lifetime plan starts straight away on web, Mac, Windows, iPhone and Android.
          </p>
          <form action="/api/appsumo/claim" method="post" className="mt-7">
            <button className={primary}>Activate on this account</button>
          </form>
          <p className="mt-4 text-[13.5px] text-muted">Not you? <Link href={`/login?next=${next}`} className="text-ink underline">Use a different account</Link>.</p>
        </div>
      ) : (
        <div className="mt-5">
          <p className="text-[15px] leading-relaxed text-ink-2">Create your ResolveX account, or sign in to the one you have. Your lifetime plan is attached the moment you&apos;re in.</p>
          <div className="mt-7 space-y-3">
            <Link href={`/signup?next=${next}`} className={primary}>Create my account</Link>
            <Link href={`/login?next=${next}`} className={secondary}>I already have an account</Link>
          </div>
        </div>
      )}
      <p className="mt-8 text-[12.5px] text-muted">Questions about your deal? Email <a href="mailto:hello@resolutex.com" className="underline">hello@resolutex.com</a>.</p>
    </div>
  );
}
