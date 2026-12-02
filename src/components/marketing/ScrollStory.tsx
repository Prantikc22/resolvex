"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Bell, Check, CircleDot, Mail, MessageSquareQuote, Search, ShieldCheck } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

/**
 * One call, all the way to done. A sticky stage; scrolling walks through the
 * four things ResolveX actually does with a conversation. Every step shown is
 * a real feature; the approval step is shown as an approval, not as magic.
 */
const STEPS = [
  { icon: CircleDot, verb: "Capture", title: "You take the call. ResolveX listens.", body: "It notices the Zoom call and offers to record from your Mac. You say yes. No bot joins." },
  { icon: MessageSquareQuote, verb: "Remember", title: "What was agreed is kept — with the quote.", body: "Decisions, deadlines and promises are pulled out with the exact words and time. Anything inferred stays marked as suggested." },
  { icon: Search, verb: "Ask", title: "Later, just ask.", body: "“What did we agree with Northwind, and what do I owe them?” The answer cites the moment it came from." },
  { icon: ShieldCheck, verb: "Done", title: "It drafts the follow-up. You approve.", body: "The email is written from what was actually said and the reminder is prepared. One tap, and it runs through your own Gmail and Calendar." },
];

const ease = [0.16, 1, 0.3, 1] as const;

export function ScrollStory() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [approved, setApproved] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setStep(Math.min(STEPS.length - 1, Math.floor(v * STEPS.length * 0.999)));
    setApproved(v > 0.9);
  });
  const fill = useTransform(scrollYProgress, (v) => `${Math.min(100, v * 100)}%`);

  if (reduce) return <StaticStory />;

  return (
    <section id="how" ref={ref} className="surface-night relative h-[420vh] scroll-mt-0 text-paper">
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <div className="mx-auto grid w-full max-w-[1240px] items-center gap-8 px-5 [&>*]:min-w-0 md:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div>
            <p className="label !text-[#9aa7bd]">One call, all the way to done</p>
            <div className="mt-5 flex gap-5">
              {/* progress rail */}
              <div className="relative hidden w-[2px] shrink-0 rounded-full bg-white/15 sm:block">
                <motion.div className="absolute inset-x-0 top-0 rounded-full bg-signal" style={{ height: fill }} />
              </div>
              <ol className="space-y-1">
                {STEPS.map((s, i) => {
                  const Icon = s.icon;
                  const active = i === step;
                  return (
                    <li key={s.verb} className={cn("rounded-2xl px-1 py-2 transition-opacity duration-500", active ? "opacity-100" : "hidden opacity-35 lg:block")}>
                      <p className="flex items-center gap-2 text-[13px] font-medium text-[#9aa7bd]">
                        <Icon className={cn("size-4", active && "text-signal")} /> {s.verb}
                      </p>
                      <p className="mt-1 text-[22px] leading-snug font-semibold tracking-[-0.02em] md:text-[26px]">{s.title}</p>
                      <AnimatePresence initial={false}>
                        {active && (
                          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4, ease }} className="overflow-hidden pt-2 text-[15.5px] leading-relaxed text-[#d5ddeb]">
                            {s.body}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          <div className="relative min-h-[400px] md:min-h-[470px]">
            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -16, scale: 0.98 }} transition={{ duration: 0.5, ease }} className="absolute inset-x-0 top-1/2 -translate-y-1/2">
                {step === 0 && <Capture />}
                {step === 1 && <Remember />}
                {step === 2 && <Ask />}
                {step === 3 && <Act approved={approved} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Frame({ title, meta, children, dark }: { title: string; meta?: React.ReactNode; children: React.ReactNode; dark?: boolean }) {
  return (
    <div className={cn("flex h-full flex-col rounded-[26px] border p-5 shadow-[0_50px_100px_-60px_rgba(11,18,32,0.55)] md:p-6", dark ? "border-white/10 bg-black/40 text-paper" : "card-dark text-paper")}>
      <div className={cn("flex items-center justify-between text-[12.5px]", "text-[#9aa7bd]")}>
        <span className="flex items-center gap-2"><LogoMark className="size-4" /> {title}</span>
        {meta}
      </div>
      <div className="mt-4 flex-1">{children}</div>
    </div>
  );
}

const LINES = [
  ["Priya", "Honestly the monthly plan is getting expensive for us."],
  ["You", "What if we moved you to annual, starting March?"],
  ["Priya", "Let's do annual, starting March. Can you send a revised quote?"],
  ["You", "I'll get it to you by Thursday."],
];

function Capture() {
  return (
    <Frame dark title="Northwind renewal · Zoom" meta={<span className="flex items-center gap-1.5"><span className="size-2 animate-pulse rounded-full bg-signal" /> Recording on your Mac · 14:31</span>}>
      <div className="flex h-14 items-center gap-[3px]">
        {Array.from({ length: 48 }).map((_, i) => (
          <motion.span key={i} className={cn("w-[3px] rounded-full", i % 11 === 5 ? "bg-signal" : "bg-[#d5ddeb]")} animate={{ height: [4, 6 + ((i * 13) % 34), 4] }} transition={{ duration: 0.8 + (i % 6) * 0.13, repeat: Infinity, ease: "easeInOut" }} />
        ))}
      </div>
      <div className="mt-5 space-y-2.5">
        {LINES.map(([who, text], i) => (
          <motion.p key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.45 }} className="text-[15px] leading-snug">
            <span className="text-[#9aa7bd]">{who}: </span>{text}
          </motion.p>
        ))}
      </div>
      <p className="mt-5 inline-flex rounded-full border border-night-line px-3 py-1 text-[12px] text-[#9aa7bd]">No bot in the call · participants were told</p>
    </Frame>
  );
}

function Remember() {
  const items = [
    { k: "Decision", t: "Northwind moves to the annual plan, starting March.", q: "“Let's do annual, starting March.” — Priya, 14:32" },
    { k: "Your promise", t: "Send Priya a revised quote by Thursday.", q: "“I'll get it to you by Thursday.” — You, 14:33" },
    { k: "Suggested", t: "Check whether annual includes SSO for them.", q: "Inferred from the discussion · not confirmed" },
  ];
  return (
    <Frame title="Northwind renewal · notes" meta={<span>12 min · 3 people</span>}>
      <div className="space-y-2.5">
        {items.map((it, i) => (
          <motion.div key={it.k} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.18, ease }} className={cn("rounded-2xl border p-4", it.k === "Suggested" ? "border-dashed border-white/20" : "border-white/10 bg-white/[0.04]")}>
            <p className={cn("text-[11.5px] font-medium", it.k === "Your promise" ? "text-signal" : "text-[#9aa7bd]")}>{it.k}</p>
            <p className="mt-1 text-[15.5px] font-medium">{it.t}</p>
            <p className="mt-1 text-[12.5px] text-[#9aa7bd]">{it.q}</p>
          </motion.div>
        ))}
      </div>
    </Frame>
  );
}

function Ask() {
  return (
    <Frame title="Ask your memory" meta={<span>Thursday, 9:02</span>}>
      <div className="flex h-full flex-col gap-3">
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-paper px-4 py-3 text-[15px] text-ink">
          What did we agree with Northwind, and what do I owe them?
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="max-w-[92%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-4 py-3 text-[15px] leading-relaxed">
          They&apos;re moving to the <b className="font-semibold">annual plan from March</b> <Cite n={1} />. You promised Priya a <b className="font-semibold">revised quote by today</b> <Cite n={2} />. Whether SSO is included is still open.
          <div className="mt-3 space-y-1 border-t border-white/10 pt-2.5 text-[12.5px] text-[#9aa7bd]">
            <p>[1] Northwind renewal · Mon 14:32</p>
            <p>[2] Northwind renewal · Mon 14:33</p>
          </div>
        </motion.div>
      </div>
    </Frame>
  );
}

function Cite({ n }: { n: number }) {
  return <span className="inline-grid size-[18px] place-items-center rounded-full bg-signal align-[2px] text-[10.5px] text-white">{n}</span>;
}

function Act({ approved }: { approved: boolean }) {
  return (
    <Frame title="Plan · 2 steps" meta={<span>“Send Priya the quote and remind me Friday”</span>}>
      <div className="space-y-2.5">
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <p className="flex items-center gap-2 text-[12.5px] text-[#9aa7bd]"><Mail className="size-3.5" /> Email via your Gmail · to Priya</p>
          <p className="mt-1.5 text-[15px] font-medium">Revised Northwind quote — annual from March</p>
          <p className="mt-1 line-clamp-2 text-[13.5px] text-[#d5ddeb]">Hi Priya, as agreed on Monday, here&apos;s the revised quote for the annual plan starting in March. I&apos;ll confirm SSO by Friday.</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <p className="flex items-center gap-2 text-[12.5px] text-[#9aa7bd]"><Bell className="size-3.5" /> Reminder</p>
          <p className="mt-1.5 text-[15px] font-medium">Confirm SSO for Northwind · Friday 9:00</p>
        </div>
      </div>
      <div className="mt-4">
        <AnimatePresence mode="wait">
          {approved ? (
            <motion.p key="done" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-center gap-2 rounded-full border border-forest-line bg-forest py-3 text-[14.5px] font-medium text-paper">
              <Check className="size-4" /> Approved · sent from your Gmail · reminder set
            </motion.p>
          ) : (
            <motion.div key="approve" exit={{ opacity: 0 }} className="flex items-center justify-between gap-3">
              <span className="text-[13px] text-[#9aa7bd]">Nothing runs until you approve.</span>
              <span className="rounded-full bg-paper px-5 py-2.5 text-[14px] font-medium text-ink">Approve 2 steps</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Frame>
  );
}

function StaticStory() {
  return (
    <section id="how" className="surface-night text-paper">
      <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8">
        <p className="label">One call, all the way to done</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="h-[440px]"><Capture /></div>
          <div className="h-[440px]"><Remember /></div>
          <div className="h-[440px]"><Ask /></div>
          <div className="h-[440px]"><Act approved /></div>
        </div>
      </div>
    </section>
  );
}
