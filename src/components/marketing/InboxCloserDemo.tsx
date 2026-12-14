"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Check, Sparkles } from "lucide-react";

type Thread = { from: string; subject: string; snippet: string; flag?: "owe" | "wait"; reason?: string; quote?: string; noise?: boolean; age: string };

const THREADS: Thread[] = [
  { from: "Dana Whitfield", subject: "Re: Q1 renewal", snippet: "Could you send the revised pricing before our Thursday call?", flag: "owe", reason: "Dana is waiting on the revised pricing", quote: "send the revised pricing before our Thursday call", age: "2d" },
  { from: "Product Weekly", subject: "This week in product", snippet: "12 launches you missed, plus…", noise: true, age: "2d" },
  { from: "Marco Ruiz", subject: "Deck for the board", snippet: "You: I'll send the deck over by Friday.", flag: "owe", reason: "You promised Marco the deck by Friday", quote: "I'll send the deck over by Friday", age: "3d" },
  { from: "Stripe", subject: "Your receipt", snippet: "Receipt #2291 for $49.00", noise: true, age: "4d" },
  { from: "Priya Shah", subject: "Partnership proposal", snippet: "You: Would Tuesday or Wednesday work to review it?", flag: "wait", reason: "Priya hasn't answered for 5 days", quote: "Would Tuesday or Wednesday work", age: "5d" },
  { from: "Calendar", subject: "Accepted: Design sync", snippet: "Alex accepted your invitation", noise: true, age: "5d" },
];

const DRAFT = "Hi Dana,\n\nHere's the revised pricing for the renewal: 3 seats move to the annual plan at the rate we discussed on Tuesday's call, and onboarding is included. Happy to walk through it Thursday.\n\nBest,\nSam";

/** step: 0 inbox · 1 scanning · 2 flagged · 3 drafting · 4 sent */
export function InboxCloserDemo() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-120px" });
  const [step, setStep] = useState(0);
  const [closed, setClosed] = useState(41);

  useEffect(() => {
    if (reduce || !inView) return;
    const durations = [1400, 1700, 2200, 3600, 1800];
    const id = window.setTimeout(() => {
      const next = (step + 1) % 5;
      setStep(next);
      if (next === 4) setClosed((c) => c + 1);
    }, durations[step]);
    return () => window.clearTimeout(id);
  }, [step, inView, reduce]);

  const shown = reduce ? 3 : step;
  const flagged = shown >= 2;

  return (
    <div ref={ref} className="relative overflow-hidden rounded-[28px] border border-night-line bg-night p-3 text-paper shadow-[0_60px_120px_-60px_rgba(5,20,60,0.8)] md:p-4">
      <div className="flex items-center justify-between px-2 pb-3 text-[12px] text-[#9aa7bd]">
        <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-[#ff5f57]" /><span className="size-2 rounded-full bg-[#febc2e]" /><span className="size-2 rounded-full bg-[#28c840]" /><span className="ml-2">Inbox · last 14 days</span></span>
        <span className="mono tabular-nums">
          closed this month <motion.span key={closed} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block text-[#8fd3a8]">{closed}</motion.span>
        </span>
      </div>
      <div className="grid gap-3 md:grid-cols-[1.1fr_1fr]">
        <div className="relative overflow-hidden rounded-2xl bg-night-2">
          {THREADS.map((t, i) => {
            const isFlag = flagged && t.flag;
            const done = shown === 4 && i === 0;
            return (
              <motion.div
                key={t.subject}
                animate={{ opacity: flagged && t.noise ? 0.28 : done ? 0.35 : 1, x: done ? 24 : 0 }}
                transition={{ duration: 0.5 }}
                className="relative border-b border-night-line px-4 py-3 last:border-0"
              >
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="truncate font-medium">{t.from}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <AnimatePresence>
                      {isFlag && !done && (
                        <motion.span
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: i * 0.12, type: "spring", stiffness: 500, damping: 26 }}
                          className={t.flag === "owe" ? "rounded-full bg-signal px-2 py-0.5 text-[10.5px] font-medium text-white" : "rounded-full bg-amber-wash px-2 py-0.5 text-[10.5px] font-medium text-amber"}
                        >
                          {t.flag === "owe" ? "You owe" : "Waiting on them"}
                        </motion.span>
                      )}
                      {done && (
                        <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-1 rounded-full bg-moss px-2 py-0.5 text-[10.5px] font-medium text-white">
                          <Check className="size-3" /> Closed
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <span className="text-[#6b7a94]">{t.age}</span>
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[13px] text-[#c4cede]">{t.subject}</p>
                <p className="truncate text-[12.5px] text-[#7d8aa3]">
                  {isFlag && t.quote ? (
                    <>
                      {t.snippet.split(t.quote)[0]}
                      <mark className="rounded bg-signal/30 px-0.5 text-paper">{t.quote}</mark>
                      {t.snippet.split(t.quote)[1]}
                    </>
                  ) : (
                    t.snippet
                  )}
                </p>
              </motion.div>
            );
          })}
          {shown === 1 && (
            <motion.div
              initial={{ top: "-10%" }}
              animate={{ top: "105%" }}
              transition={{ duration: 1.5, ease: "linear" }}
              className="pointer-events-none absolute inset-x-0 h-16 bg-[linear-gradient(180deg,transparent,rgba(29,107,255,0.28),transparent)]"
            />
          )}
        </div>

        <div className="flex min-h-[340px] flex-col rounded-2xl bg-paper p-4 text-ink">
          <AnimatePresence mode="wait">
            {shown < 2 ? (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="m-auto text-center">
                <p className="text-[13px] text-muted">{shown === 1 ? "Reading 124 threads…" : "Your inbox, as it is."}</p>
                <p className="mt-1 text-[22px] font-semibold tracking-[-0.03em]">{shown === 1 ? "Looking for open loops" : "Who's waiting on you?"}</p>
              </motion.div>
            ) : shown === 2 ? (
              <motion.div key="list" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-2">
                <p className="label">Found 3 open loops</p>
                {THREADS.filter((t) => t.flag).map((t, i) => (
                  <motion.div key={t.from} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 * i }} className="rounded-xl border border-line p-3">
                    <p className="flex justify-between text-[12px] text-muted"><span className="font-medium text-ink">{t.from}</span>{t.age}</p>
                    <p className="mt-0.5 text-[13.5px]">{t.reason}</p>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div key="draft" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex h-full flex-col">
                <p className="flex items-center gap-1.5 text-[12px] text-muted"><Sparkles className="size-3.5 text-signal" /> Reply to Dana · in your voice</p>
                <p className="mt-1 rounded-lg bg-amber-wash px-2.5 py-1.5 text-[11.5px] text-amber">Pricing from your Tuesday call notes</p>
                <motion.p
                  initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
                  animate={{ clipPath: "inset(0 0 0% 0)" }}
                  transition={{ duration: 2.2, ease: "linear" }}
                  className="mt-3 flex-1 whitespace-pre-line text-[13px] leading-relaxed text-ink-2"
                >
                  {DRAFT}
                </motion.p>
                <div className="mt-3 flex gap-2">
                  <motion.span
                    animate={shown === 4 ? { scale: [1, 0.94, 1] } : { boxShadow: ["0 0 0 0 rgba(29,107,255,0.5)", "0 0 0 10px rgba(29,107,255,0)"] }}
                    transition={shown === 4 ? { duration: 0.3 } : { duration: 1.2, repeat: Infinity }}
                    className="rounded-full bg-signal px-4 py-2 text-[13px] font-medium text-white"
                  >
                    {shown === 4 ? "Sent ✓" : "Send reply"}
                  </motion.span>
                  <span className="rounded-full border border-line px-4 py-2 text-[13px]">Edit</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
