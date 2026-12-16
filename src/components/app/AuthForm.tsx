"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button, Field, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/app";
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const params = useSearchParams();
  const router = useRouter();
  const next = safeNext(params.get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(params.get("error") ? "That sign-in link didn't work. Please try again." : null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const afterSignup = next === "/app" ? "/onboarding" : next;
    const redirect = `${window.location.origin}/auth/callback?next=${encodeURIComponent(mode === "signup" ? afterSignup : next)}`;
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: redirect, data: { full_name: name, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone } },
        });
        if (err) throw err;
        if (data.session) router.push(afterSignup);
        else setSent(email);
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        router.push(next);
        router.refresh();
      }
    } catch (err) {
      const message = (err as Error).message;
      setError(/invalid login/i.test(message) ? "That email and password don't match." : /not confirmed/i.test(message) ? "Please confirm your email first — check your inbox." : message);
    } finally {
      setBusy(false);
    }
  };

  const magicLink = async () => {
    if (!email) return setError("Enter your email first.");
    setBusy(true);
    const { error: err } = await createClient().auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`, shouldCreateUser: false } });
    setBusy(false);
    if (err) setError(err.message);
    else setSent(email);
  };

  const google = async () => {
    setGoogleBusy(true);
    // New Google users land in onboarding; onboarding sends anyone already set up straight on to the app.
    const after = next === "/app" ? "/onboarding" : next;
    const { error: err } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(after)}` } });
    if (err) {
      setGoogleBusy(false);
      toast.error(err.message.includes("not enabled") ? "Google sign-in isn't enabled yet. Use email instead." : err.message);
    }
  };

  if (sent) {
    return (
      <div>
        <h1 className="text-[32px] font-semibold tracking-[-0.04em]">Check your inbox</h1>
        <p className="mt-3 text-[15px] text-ink-2">We sent a link to <strong>{sent}</strong>. Open it on this device to continue.</p>
        <p className="mt-6 text-[13px] text-muted">Nothing arrived after a minute? Check spam, or <button className="underline" onClick={() => setSent(null)}>try again</button>.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[34px] font-semibold tracking-[-0.04em]">{mode === "signup" ? "Start free" : "Welcome back"}</h1>
      <p className="mt-2 text-[15px] text-muted">{mode === "signup" ? "No card. Everything works on the free plan." : "Sign in to your ResolveX workspace."}</p>
      {process.env.NEXT_PUBLIC_GOOGLE_AUTH === "1" && (
        <>
          {/* Google's sign-in button guidelines: white fill, #747775 border, full-colour G, "Continue with Google" */}
          <button
            type="button"
            onClick={google}
            disabled={googleBusy}
            className="mt-8 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#747775] bg-white px-4 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f8f9fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal disabled:opacity-60"
          >
            <Image src="/google-g.svg" alt="" width={20} height={20} />
            {googleBusy ? "Opening Google…" : "Continue with Google"}
          </button>
          <div className="my-6 flex items-center gap-3 text-[12px] text-muted"><span className="h-px flex-1 bg-line" />or use your email<span className="h-px flex-1 bg-line" /></div>
        </>
      )}
      <form onSubmit={submit} className={process.env.NEXT_PUBLIC_GOOGLE_AUTH === "1" ? "space-y-4" : "mt-8 space-y-4"}>
        {mode === "signup" && (
          <Field label="Your name">
            <Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
          </Field>
        )}
        <Field label="Work email">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </Field>
        <Field label="Password" hint={mode === "signup" ? "At least 8 characters." : undefined}>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={mode === "signup" ? 8 : undefined} required />
        </Field>
        {error && <p className="text-[13.5px] text-brick" role="alert">{error}</p>}
        <Button size="lg" className="w-full" loading={busy}>{mode === "signup" ? "Create account" : "Sign in"}</Button>
      </form>
      <div className="mt-6 flex flex-col gap-2 text-[13.5px] text-muted">
        {mode === "login" ? (
          <>
            <button type="button" onClick={magicLink} className="text-left underline-offset-4 hover:underline">Email me a sign-in link instead</button>
            <Link href="/forgot-password" className="hover:underline">Forgot password?</Link>
            <p>New here? <Link href={`/signup${next !== "/app" ? `?next=${encodeURIComponent(next)}` : ""}`} className="text-ink underline">Create an account</Link></p>
          </>
        ) : (
          <p>Already have an account? <Link href={`/login${next !== "/app" ? `?next=${encodeURIComponent(next)}` : ""}`} className="text-ink underline">Sign in</Link></p>
        )}
      </div>
    </div>
  );
}
