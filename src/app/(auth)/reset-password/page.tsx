"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, Field, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.04em]">Choose a new password</h1>
      <form
        className="mt-8 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          const { error: err } = await createClient().auth.updateUser({ password });
          setBusy(false);
          if (err) return setError(err.message);
          toast.success("Password updated");
          router.push("/app");
        }}
      >
        <Field label="New password" hint="At least 8 characters.">
          <Input type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
        </Field>
        {error && <p className="text-[13.5px] text-brick">{error}</p>}
        <Button size="lg" className="w-full" loading={busy}>Update password</Button>
      </form>
    </div>
  );
}
