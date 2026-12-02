"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { EyeOff, Mic, Search, Sparkles } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { SectionHead } from "@/components/marketing/Sections";
import { cn } from "@/lib/utils";

/** Cycles 0..n-1 while in view; frozen on the last step for reduced motion. */
function useSteps(n: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15%" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setStep((s) => (s + 1) % n), ms);
    return () => clearInterval(id);
  }, [inView, reduce, n, ms]);
  return { ref, step: reduce ? n - 1 : step };
}

const ease = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ */
/* One memory, every device                                            */
/* ------------------------------------------------------------------ */

export function Everywhere() {
  const { ref, step } = useSteps(4, 2600);
  return (
    <section className="bg-stone">
      <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-32">
        <SectionHead
          eyebrow="One memory, everywhere"
          title="Say it on your phone. Find it on your Mac."
          italic={["Mac."]}
          body="Record from wherever you are: one shortcut on your Mac or PC, Siri or a single tap on your phone, the web when you’re at a browser. It all lands in one memory you can ask from any of them, even from Claude or Cursor."
        />
        <div ref={ref} className="mt-14 grid gap-4 [&>*]:min-w-0 lg:grid-cols-[0.8fr_1.2fr_1fr]">
          <Device label="iPhone" active={step === 0} note="On a walk">
            <div className="flex h-full flex-col items-center justify-center gap-5 py-6">
              <motion.div
                animate={step === 0 ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                transition={{ duration: 1.2, repeat: step === 0 ? Infinity : 0 }}
                className={cn("grid size-16 place-items-center rounded-full", step === 0 ? "bg-signal text-white" : "border border-line bg-white text-muted")}
              >
                <Mic className="size-6" />
              </motion.div>
              <Bars live={step === 0} />
              <p className="max-w-[220px] text-center text-[14px] leading-snug text-ink-2">“Idea — offer agencies a yearly plan with two seats.”</p>
            </div>
          </Device>

          <Device label="Mac" active={step === 1 || step === 3} note="Back at your desk">
            <div className="space-y-2 py-2">
              <p className="text-[12.5px] text-muted">Memory · today</p>
              <AnimatePresence initial={false}>
                {step >= 1 && (
                  <motion.div key="new" initial={{ opacity: 0, y: -12, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease }}>
                    <Row title="Agencies: yearly plan, two seats" meta="Voice note · iPhone · 8:14" fresh={step === 1} />
                  </motion.div>
                )}
              </AnimatePresence>
              <Row title="Pricing review with Maya" meta="Meeting · Zoom · Mon" />
              <Row title="Dana — recap sent" meta="Action · Gmail · Mon" />
              {step === 3 && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 text-[13px]">
                  <Image src="/logos/claude.svg" alt="" width={16} height={16} />
                  <span className="text-ink-2">Claude used your memory via ResolveX</span>
                </motion.div>
              )}
            </div>
          </Device>

          <Device label="Web" active={step === 2} note="Anywhere">
            <div className="flex h-full flex-col gap-3 py-2">
              <div className="flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-[13.5px]">
                <Search className="size-4 text-muted" />
                <span className={step >= 2 ? "text-ink" : "text-muted"}>{step >= 2 ? "What was my agency pricing idea?" : "Ask your memory…"}</span>
              </div>
              <AnimatePresence>
                {step >= 2 && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, delay: 0.35, ease }} className="rounded-2xl bg-ink p-4 text-paper">
                    <p className="flex items-center gap-1.5 text-[12px] text-[#9aa7bd]"><LogoMark className="size-4" /> Answer</p>
                    <p className="mt-1.5 text-[14.5px] leading-snug">A yearly plan for agencies that includes two seats.</p>
                    <p className="mt-2 inline-flex rounded-full bg-night-2 px-2.5 py-1 text-[11.5px] text-[#d5ddeb]">Source: voice note · iPhone · 8:14</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Device>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {["Mac app", "Windows app", "Web app", "Claude & Cursor (MCP)", "iPhone · soon", "Android · soon"].map((d, i) => (
            <motion.span key={d} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07 }} className={cn("rounded-full border px-3.5 py-1.5 text-[13.5px]", d.includes("soon") ? "border-dashed border-ink/25 text-muted" : "border-ink/15 bg-white text-ink")}>
              {d}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Device({ label, note, active, children }: { label: string; note: string; active: boolean; children: React.ReactNode }) {
  return (
    <motion.div
      animate={{ y: active ? -6 : 0, borderColor: active ? "rgba(11,18,32,0.9)" : "rgba(11,18,32,0.12)" }}
      transition={{ duration: 0.5, ease }}
      className="card-lift flex min-h-[320px] flex-col rounded-[24px] border p-5"
    >
      <div className="flex items-center justify-between">
        <p className="text-[15px] font-medium">{label}</p>
        <span className="flex items-center gap-1.5 text-[12.5px] text-muted">
          <span className={cn("size-1.5 rounded-full transition-colors", active ? "bg-signal" : "bg-line")} />
          {note}
        </span>
      </div>
      <div className="mt-3 flex-1">{children}</div>
    </motion.div>
  );
}

function Row({ title, meta, fresh }: { title: string; meta: string; fresh?: boolean }) {
  return (
    <div className={cn("rounded-xl border px-3.5 py-2.5 transition-colors duration-700", fresh ? "border-signal bg-white shadow-[0_0_0_3px_rgba(29,107,255,0.12)]" : "border-line-2 bg-white")}>
      <p className="text-[14px] font-medium">{title}</p>
      <p className="text-[12px] text-muted">{meta}</p>
    </div>
  );
}

function Bars({ live }: { live: boolean }) {
  return (
    <div className="flex h-8 items-center gap-[3px]">
      {Array.from({ length: 22 }).map((_, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-ink"
          animate={live ? { height: [6, 8 + ((i * 7) % 22), 6] } : { height: 4 }}
          transition={{ duration: 0.7 + (i % 5) * 0.12, repeat: live ? Infinity : 0, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Help during the call                                                */
/* ------------------------------------------------------------------ */

const CALL = [
  { who: "Priya", text: "Before we sign — what did we agree on timeline last week?" },
  { who: "Priya", text: "And is SSO included in the yearly plan?" },
];
const HELP = [
  { say: ["Launch on March 3rd, with the pilot starting Feb 17.", "Offer to resend the kickoff recap after the call."], source: "Kickoff call · Tue · 14:32" },
  { say: ["Yes — SSO is in every yearly plan.", "Mention the security doc you shared on the 4th."], source: "Pricing notes · voice note · Thu" },
];

export function InCallHelp() {
  const { ref, step } = useSteps(4, 3000);
  const q = step < 2 ? 0 : 1;
  const showCard = step % 2 === 1;
  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-24 [&>*]:min-w-0 md:px-8 md:py-32 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="label">During the call</p>
          <h2 className="display mt-4 text-[40px] md:text-[60px]">
            It doesn&apos;t just remember the meeting. <span className="serif font-normal italic">It helps you in it.</span>
          </h2>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-2">
            When someone asks you something, a small private card suggests what to say — pulled from your own past meetings and notes, with the source. Ask it anything mid-call, too. No bot joins, and with Private mode the card stays off screen shares.
          </p>
          <ul className="mt-8 space-y-3 text-[15px] text-ink">
            {[
              [Sparkles, "Spots the question as it's asked — no typing"],
              [Search, "Answers from your memory, never made-up facts"],
              [EyeOff, "Private mode hides the card from screen sharing"],
            ].map(([Icon, t]) => {
              const I = Icon as typeof Sparkles;
              return (
                <li key={t as string} className="flex items-center gap-3"><I className="size-4 shrink-0 text-signal" />{t as string}</li>
              );
            })}
          </ul>
        </div>

        <div ref={ref} className="relative rounded-[24px] border border-ink bg-night p-4 text-paper shadow-[0_50px_100px_-50px_rgba(11,18,32,0.7)] md:mb-24 md:p-5">
          <div className="flex items-center justify-between text-[12.5px] text-[#9aa7bd]">
            <span className="flex items-center gap-2"><span className="size-2 animate-pulse rounded-full bg-signal" /> Renewal call · 23:41</span>
            <span>Zoom</span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {["Priya", "You"].map((p) => (
              <div key={p} className="relative grid aspect-[4/3] place-items-center rounded-2xl bg-[#18223a]">
                <span className="grid size-14 place-items-center rounded-full bg-[#24304d] text-[18px] font-medium">{p[0]}</span>
                <span className="absolute bottom-2 left-2.5 text-[12px] text-[#d5ddeb]">{p}</span>
                {p === "Priya" && !showCard && (
                  <motion.span className="absolute inset-0 rounded-2xl border-2 border-signal/70" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.2, repeat: Infinity }} />
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 min-h-[52px] rounded-xl bg-[#18223a] px-3.5 py-2.5 text-[14px]">
            <AnimatePresence mode="wait">
              <motion.p key={q} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <span className="text-[#9aa7bd]">{CALL[q].who}: </span>{CALL[q].text}
              </motion.p>
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {showCard && (
              <motion.div
                key={`card-${q}`}
                initial={{ opacity: 0, y: 16, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.5, ease }}
                className="mt-3 rounded-2xl bg-paper p-4 text-ink border border-line shadow-[0_30px_60px_-30px_rgba(0,0,0,0.55)] md:absolute md:right-[-18px] md:bottom-[-104px] md:mt-0 md:w-[330px]"
              >
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[12.5px] font-medium"><LogoMark className="size-4" /> You could say</p>
                  <span className="flex items-center gap-1 text-[11.5px] text-muted"><EyeOff className="size-3" /> Only you see this</span>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {HELP[q].say.map((s, i) => (
                    <motion.li key={s} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.15 }} className="text-[14px] leading-snug">
                      {s}
                    </motion.li>
                  ))}
                </ul>
                <p className="mt-2.5 text-[11.5px] text-muted">From: {HELP[q].source}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
