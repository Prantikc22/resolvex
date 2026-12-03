"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Laptop } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button, Input } from "@/components/ui";
import { api } from "@/lib/client/api";

function LinkInner() {
  const params = useSearchParams();
  const [code, setCode] = useState(params.get("code") ?? "");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [device, setDevice] = useState("");
  const [error, setError] = useState<string | null>(null);

  const approve = async () => {
    setState("busy");
    setError(null);
    try {
      const result = await api<{ deviceName: string }>("/api/devices/link/approve", { method: "POST", json: { code } });
      setDevice(result.deviceName);
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  };

  return (
    <div data-clarity-mask="true" className="mx-auto flex min-h-dvh max-w-md flex-col px-6 py-8">
      <Logo />
      <div className="flex flex-1 flex-col justify-center">
        {state === "done" ? (
          <>
            <span className="grid size-12 place-items-center rounded-full bg-moss-wash text-moss"><Check className="size-6" /></span>
            <h1 className="mt-6 text-[32px] font-semibold tracking-[-0.04em]">{device} is signed in</h1>
            <p className="mt-2 text-[15px] text-ink-2">Go back to the ResolveX app — it will finish setting up in a moment. You can close this tab.</p>
          </>
        ) : (
          <>
            <Laptop className="size-8" />
            <h1 className="mt-6 text-[32px] font-semibold tracking-[-0.04em]">Sign in the desktop app</h1>
            <p className="mt-2 text-[15px] text-ink-2">Check that this code matches the one shown in the ResolveX app, then approve. Only approve codes you started yourself.</p>
            <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="XXXX-XXXX" className="mono mt-8 h-14 text-center text-[24px] tracking-[0.2em]" maxLength={9} />
            {error && <p className="mt-3 text-[13.5px] text-brick">{error}</p>}
            <Button size="lg" className="mt-4" loading={state === "busy"} disabled={code.length < 9} onClick={approve}>Approve this device</Button>
            <p className="mt-4 text-[12.5px] text-muted">You can sign devices out any time in Settings → Devices.</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function LinkPage() {
  return (
    <Suspense>
      <LinkInner />
    </Suspense>
  );
}
