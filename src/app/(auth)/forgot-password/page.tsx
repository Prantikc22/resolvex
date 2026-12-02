"use client";

import { useState } from "react";
import { Button, Field, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.04em]">Reset password</h1>
      {sent ? (
        <p className="mt-3 text-[15px] text-ink-2">If an account exists for <strong>{email}</strong>, a reset link is on its way.</p>
      ) : (
        <form
          className="mt-8 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const { error: err } = await createClient().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` });
            setBusy(false);
            if (err) setError(err.message);
            else setSent(true);
          }}
        >
          <Field label="Email">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          {error && <p className="text-[13.5px] text-brick">{error}</p>}
          <Button size="lg" className="w-full" loading={busy}>Send reset link</Button>
        </form>
      )}
    </div>
  );
}
