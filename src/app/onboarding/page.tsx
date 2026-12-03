"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Cloud, Cpu, Download, Mic } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Waveform } from "@/components/marketing/demos/Waveform";
import { Button, Input } from "@/components/ui";
import { api, ApiError } from "@/lib/client/api";
import { describeRecorderError, Recorder, type RecorderError } from "@/lib/client/recorder";
import { encodeWav } from "@/lib/client/wav";
import { localCapabilityCached } from "@/lib/client/local-asr";
import { useClientValue } from "@/lib/client/use-client-value";
import { cn } from "@/lib/utils";

const STEPS = ["You", "Voice", "Try it", "Everywhere"];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [engine, setEngine] = useState<"auto" | "local" | "cloud">("auto");
  const [mode, setMode] = useState("natural");
  const timezone = useClientValue(() => Intl.DateTimeFormat().resolvedOptions().timeZone, "UTC");
  const cap = useClientValue(localCapabilityCached, null);

  useEffect(() => {
    api<{ user: { name: string | null }; onboarding: { completed?: boolean } }>("/api/me")
      .then((me) => {
        if (me.user.name) setName(me.user.name);
        if (me.onboarding?.completed) router.replace("/app");
      })
      .catch(() => undefined);
  }, [router]);

  const next = async () => {
    if (step === 0) await api("/api/me", { method: "PATCH", json: { fullName: name || undefined, timezone } }).catch(() => undefined);
    if (step === 1) await api("/api/me", { method: "PATCH", json: { preferences: { transcription_engine: engine, writing_mode: mode } } }).catch(() => undefined);
    if (step === STEPS.length - 1) {
      await api("/api/me", { method: "PATCH", json: { onboarding: { completed: true, completed_at: new Date().toISOString() } } });
      await api("/api/analytics", { method: "POST", json: { name: "onboarding_completed" } }).catch(() => undefined);
      router.push("/app");
      return;
    }
    setStep((s) => s + 1);
  };

  return (
    <div data-clarity-mask="true" className="min-h-dvh">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Logo />
        <div className="flex gap-1.5">
          {STEPS.map((s, i) => (
            <span key={s} className={cn("h-1 w-8 rounded-full transition-colors duration-500", i <= step ? "bg-ink" : "bg-line")} />
          ))}
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 pt-10 pb-20">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
            {step === 0 && (
              <>
                <p className="label">Step 1 of 4</p>
                <h1 className="display mt-3 text-[48px] md:text-[64px]">Hi<span className="serif font-normal italic">{name ? `, ${name.split(" ")[0]}` : ""}</span>.</h1>
                <p className="mt-4 max-w-lg text-[17px] text-ink-2">Two minutes to set up. First, what should ResolveX call you?</p>
                <div className="mt-8 max-w-md space-y-3">
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoFocus />
                  <p className="text-[13px] text-muted">Time zone: <span className="mono">{timezone}</span> — used for reminders. Change it later in Settings.</p>
                </div>
              </>
            )}
            {step === 1 && (
              <>
                <p className="label">Step 2 of 4</p>
                <h1 className="display mt-3 text-[44px] md:text-[56px]">How should we hear you?</h1>
                <div className="mt-8 grid gap-3 md:grid-cols-3">
                  {[
                    { v: "auto" as const, icon: Cloud, t: "Automatic", d: "Recommended. Fast cloud recognition, with on-device fallback." },
                    { v: "local" as const, icon: Cpu, t: "On this device", d: cap?.supported ? "Most private, free. Needs a decent machine." : cap?.reason ?? "" },
                    { v: "cloud" as const, icon: Cloud, t: "Cloud only", d: "Best for older or low-powered computers." },
                  ].map((o) => (
                    <button key={o.v} disabled={o.v === "local" && !cap?.supported} onClick={() => setEngine(o.v)} className={cn("rounded-2xl border p-5 text-left transition-all disabled:opacity-50", engine === o.v ? "border-ink bg-card shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-line hover:border-ink-2")}>
                      <o.icon className="size-5" />
                      <p className="mt-4 text-[15px] font-medium">{o.t}</p>
                      <p className="mt-1 text-[13px] text-muted">{o.d}</p>
                    </button>
                  ))}
                </div>
                <p className="label mt-10">Default writing style</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["natural", "polished", "concise", "professional"].map((m) => (
                    <button key={m} onClick={() => setMode(m)} className={cn("rounded-full border px-4 py-2 text-[14px] capitalize", mode === m ? "border-ink bg-ink text-paper" : "border-line")}>{m}</button>
                  ))}
                </div>
                <p className="mt-3 text-[13px] text-muted">Natural is cleaned up on your device for free. You can switch styles any time.</p>
              </>
            )}
            {step === 2 && <TryIt mode={mode} />}
            {step === 3 && (
              <>
                <p className="label">Step 4 of 4</p>
                <h1 className="display mt-3 text-[44px] md:text-[56px]">Now, everywhere.</h1>
                <p className="mt-4 max-w-lg text-[17px] text-ink-2">The Mac app puts dictation, Smart Paste and screen help behind a shortcut in every app. Sign it in with one click from here.</p>
                <div className="mt-8 grid gap-3 md:grid-cols-2">
                  <Link href="/download" target="_blank" className="flex items-center justify-between rounded-2xl border border-ink bg-ink p-5 text-paper">
                    <span><span className="block text-[16px] font-medium">Download for Mac</span><span className="text-[13px] text-[#9aa7bd]">macOS 13 or later</span></span>
                    <Download className="size-5" />
                  </Link>
                  <div className="rounded-2xl border border-line bg-card p-5 text-[13.5px] text-ink-2">
                    <p className="font-medium text-ink">Not on a Mac?</p>
                    <p className="mt-1">Everything else — meetings, memory, Ask, tasks and a dictation pad — works in your browser, including on your phone.</p>
                  </div>
                </div>
                <div className="mt-8 rounded-2xl border border-line p-5">
                  <p className="text-[15px] font-medium">What Free includes, and what Pro adds</p>
                  <p className="mt-1 text-[13.5px] text-muted">Free: unlimited on-device transcription, 60 cloud minutes, 150 AI requests a month. Pro ($19/mo): 600 cloud minutes, 3,000 AI requests, screen help and approved actions at real-work volume. Upgrade whenever it&apos;s useful — from Plan & usage.</p>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="mt-12 flex items-center justify-between">
          {step > 0 ? <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>Back</Button> : <span />}
          <Button size="lg" onClick={next}>
            {step === STEPS.length - 1 ? "Open my workspace" : step === 2 ? "Continue" : "Next"} <ArrowRight className="size-4" />
          </Button>
        </div>
      </main>
    </div>
  );
}

function TryIt({ mode }: { mode: string }) {
  const [state, setState] = useState<"idle" | "listening" | "working" | "done">("idle");
  const [level, setLevel] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recorder = useRef<Recorder | null>(null);

  const start = async () => {
    setError(null);
    try {
      const rec = new Recorder();
      rec.onLevel = setLevel;
      await rec.start();
      recorder.current = rec;
      setState("listening");
    } catch (err) {
      setError(describeRecorderError((err as { code?: RecorderError }).code ?? "unknown"));
    }
  };
  const stop = async () => {
    const rec = recorder.current;
    if (!rec) return;
    recorder.current = null;
    setState("working");
    const { samples } = await rec.stop();
    try {
      const form = new FormData();
      form.set("audio", encodeWav(samples), "try.wav");
      form.set("mode", mode);
      form.set("app", "ResolveX onboarding");
      const result = await api<{ text: string; empty?: boolean }>("/api/voice/transcribe", { method: "POST", body: form });
      setText(result.empty ? "" : result.text);
      setState("done");
      if (result.empty) setError("We didn't catch anything — try again, a little closer to the mic.");
    } catch (err) {
      setError((err as ApiError).message);
      setState("idle");
    }
  };

  return (
    <>
      <p className="label">Step 3 of 4</p>
      <h1 className="display mt-3 text-[44px] md:text-[56px]">Say something.</h1>
      <p className="mt-4 max-w-lg text-[17px] text-ink-2">Try: <span className="serif text-[19px] italic">“um, remind the team the review moves to Thursday — scratch that, Friday — new paragraph thanks everyone”</span></p>
      <div className="mt-10 flex flex-col items-center rounded-3xl border border-line bg-card px-6 py-10">
        <button
          onClick={state === "listening" ? stop : start}
          disabled={state === "working"}
          className={cn("grid size-24 place-items-center rounded-full transition-all", state === "listening" ? "scale-105 bg-signal text-white" : "bg-ink text-paper hover:scale-105")}
          aria-label={state === "listening" ? "Stop" : "Start talking"}
        >
          {state === "working" ? <span className="size-6 animate-spin rounded-full border-2 border-paper border-t-transparent" /> : <Mic className="size-8" />}
        </button>
        <div className="mt-5 h-8">
          {state === "listening" ? <Waveform active level={level} bars={30} className="h-8 w-56 text-ink" /> : <p className="text-[14px] text-muted">{state === "working" ? "Writing it up…" : state === "done" ? "Here's what ResolveX wrote:" : "Tap to talk, tap again when you're done"}</p>}
        </div>
        {text && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 w-full max-w-lg rounded-2xl bg-paper p-5 text-[16px] leading-relaxed whitespace-pre-wrap">
            <Check className="mb-2 size-4 text-moss" />
            {text}
          </motion.div>
        )}
        {error && <p className="mt-4 max-w-md text-center text-[13.5px] text-brick">{error}</p>}
      </div>
      <p className="mt-3 text-[12.5px] text-muted">Your browser will ask for microphone access. You can skip this step.</p>
    </>
  );
}
