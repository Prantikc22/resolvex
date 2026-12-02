"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { Bell, CalendarDays, Check, CircleSlash, Link2, Mail, Mic, User } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

/**
 * Deep-green showcase after the hero. One scenario, three states driven by
 * scroll: you speak → ResolveX remembers (and links to what it already knows)
 * → it prepares the follow-through, asks for approval, and shows exactly
 * what ran and what didn't.
 */
const SAID =
  "Quick one after standup. Dana says the launch moves to Friday — design needs one more day on onboarding. I still owe her the press list, I'll send it by Wednesday. Remind me Tuesday afternoon.";

const HIGHLIGHTS: { text: string; kind: "decision" | "person" | "date" | "commitment" }[] = [
  { text: "Dana", kind: "person" },
  { text: "launch moves to Friday", kind: "decision" },
  { text: "I'll send it by Wednesday", kind: "commitment" },
  { text: "Tuesday afternoon", kind: "date" },
];

const KIND = {
  decision: { label: "Decision", cls: "decoration-[#8cc8ff]" },
  person: { label: "Person", cls: "decoration-[#f3c9a8]" },
  date: { label: "Date", cls: "decoration-[#c9c4f0]" },
  commitment: { label: "Your promise", cls: "decoration-signal" },
};

const STAGES = ["Speak", "Remember", "Act"] as const;
const ease = [0.16, 1, 0.3, 1] as const;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function ConversationFlow() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [p, setP] = useState(reduce ? 1 : 0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => !reduce && setP(v));

  const stage = p < 0.34 ? 0 : p < 0.67 ? 1 : 2;
  const local = stage === 0 ? clamp01(p / 0.3) : stage === 1 ? clamp01((p - 0.34) / 0.28) : clamp01((p - 0.67) / 0.28);

  return (
    <section id="how" ref={ref} className={cn("surface-forest relative text-paper", reduce ? "" : "h-[340vh]")} aria-label="From conversation to completion">
      <div className={cn("flex flex-col overflow-hidden", reduce ? "py-24" : "sticky top-0 h-screen pt-24 pb-8 md:pt-28")}>
        <div className="mx-auto w-full max-w-[1240px] px-5 md:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="label !text-forest-ink">Speak → Remember → Act</p>
              <h2 className="display mt-3 text-[36px] md:text-[60px]">
                From conversation <span className="serif font-normal italic">to completion.</span>
              </h2>
            </div>
            {/* stage tracker */}
            <ol className="flex gap-2">
              {STAGES.map((s, i) => (
                <li key={s} className="w-24 md:w-32">
                  <p className={cn("text-[13px] font-medium transition-colors", i <= stage ? "text-paper" : "text-forest-ink/50")}>
                    <span className="mr-1.5 tabular-nums opacity-60">0{i + 1}</span>
                    {s}
                  </p>
                  <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/15">
                    <div className="h-full rounded-full bg-signal transition-[width] duration-150" style={{ width: `${i < stage ? 100 : i === stage ? local * 100 : 0}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="relative mx-auto mt-6 w-full max-w-[1240px] flex-1 px-5 md:mt-8 md:px-8">
          <div className="h-full overflow-hidden rounded-[26px] border border-white/30 bg-[#ffffff] text-ink shadow-[0_70px_140px_-60px_rgba(0,0,0,0.75)]">
            {/* window chrome */}
            <div className="flex items-center gap-3 border-b border-line-2 px-5 py-3">
              <span className="flex gap-1.5"><i className="size-2.5 rounded-full bg-line" /><i className="size-2.5 rounded-full bg-line" /><i className="size-2.5 rounded-full bg-line" /></span>
              <span className="flex items-center gap-1.5 text-[12.5px] text-muted"><LogoMark className="size-4" /> ResolveX · {["Voice note", "Memory", "Plan"][stage]}</span>
            </div>
            <div className="relative h-[calc(100%-45px)] min-h-[380px] p-5 md:p-7">
              <AnimatePresence mode="wait">
                <motion.div key={stage} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.45, ease }} className="h-full">
                  {stage === 0 && <Speak t={local} />}
                  {stage === 1 && <Remember t={local} />}
                  {stage === 2 && <Act t={local} />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Speak({ t }: { t: number }) {
  const words = SAID.split(" ");
  const shown = Math.max(1, Math.round(words.length * Math.min(1, t * 1.1)));
  const done = t > 0.92;
  return (
    <div className="grid h-full gap-6 [&>*]:min-w-0 md:grid-cols-[260px_1fr]">
      <div className="flex flex-col items-center justify-center rounded-[22px] bg-ink p-6 text-paper">
        <span className={cn("grid size-16 place-items-center rounded-full transition-colors", done ? "bg-forest" : "bg-signal text-white")}>
          {done ? <Check className="size-6" /> : <Mic className="size-6" />}
        </span>
        <div className="mt-5 flex h-10 items-center gap-[3px]">
          {Array.from({ length: 22 }).map((_, i) => (
            <motion.span key={i} className="w-[3px] rounded-full bg-paper" animate={done ? { height: 4 } : { height: [5, 8 + ((i * 7) % 26), 5] }} transition={{ duration: 0.7 + (i % 5) * 0.12, repeat: done ? 0 : Infinity }} />
          ))}
        </div>
        <p className="mt-4 text-[13px] text-[#9aa7bd]">{done ? "Saved to memory · 0:14" : "Holding ⌥ · listening"}</p>
      </div>
      <div className="flex flex-col justify-center">
        <p className="label">What you said</p>
        <p className="serif mt-3 text-[22px] leading-snug md:text-[30px]">
          {words.slice(0, shown).join(" ")}
          {!done && <span className="ml-1 inline-block h-[0.9em] w-[2px] translate-y-[2px] animate-pulse bg-signal" />}
        </p>
        <p className="mt-6 text-[13.5px] text-muted">Captured anywhere: one key on your Mac or PC, Siri or one tap on your phone, or a whole meeting recorded without a bot. No browser tab needed.</p>
      </div>
    </div>
  );
}

function Remember({ t }: { t: number }) {
  let text: (string | React.ReactElement)[] = [SAID];
  HIGHLIGHTS.forEach((h, i) => {
    const on = t > 0.1 + i * 0.16;
    text = text.flatMap((part): (string | React.ReactElement)[] => {
      if (typeof part !== "string" || !part.includes(h.text)) return [part];
      const [a, b] = part.split(h.text);
      return [a, <span key={h.text} className={cn("underline decoration-[3px] underline-offset-[5px] transition-colors duration-500", on ? KIND[h.kind].cls : "decoration-transparent")}>{h.text}</span>, b];
    });
  });
  const cards = [
    { kind: "decision" as const, icon: CalendarDays, title: "Launch moves to Friday, Dec 4", meta: "“design needs one more day on onboarding”" },
    { kind: "person" as const, icon: User, title: "Dana Ruiz · Northwind", meta: "Linked to 3 earlier meetings · project “Launch plan”", link: true },
    { kind: "commitment" as const, icon: Check, title: "You → Dana: send the press list by Wed, Dec 2", meta: "Also promised in Monday's Northwind call", link: true },
    { kind: "date" as const, icon: Bell, title: "Reminder requested: Tue, Dec 1 · 3:00 PM", meta: "From “Tuesday afternoon”, in your time zone" },
  ];
  return (
    <div className="grid h-full gap-6 [&>*]:min-w-0 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col justify-center">
        <p className="label">ResolveX found</p>
        <p className="mt-3 text-[18px] leading-relaxed text-ink-2 md:text-[21px]">{text}</p>
      </div>
      <div className="flex flex-col justify-center gap-2.5">
        {cards.map((c, i) => {
          const on = t > 0.12 + i * 0.16;
          const Icon = c.icon;
          return (
            <motion.div key={c.title} initial={false} animate={{ opacity: on ? 1 : 0, x: on ? 0 : 24 }} transition={{ duration: 0.45, ease }} className="card-lift rounded-2xl px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-[11.5px] font-medium text-muted"><Icon className="size-3.5" /> {KIND[c.kind].label}</span>
                {c.link && <span className="flex items-center gap-1 text-[11.5px] text-forest"><Link2 className="size-3" /> connected</span>}
              </div>
              <p className="mt-1 text-[15px] font-medium">{c.title}</p>
              <p className="text-[12.5px] text-muted">{c.meta}</p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

type StepState = "waiting" | "done" | "skipped";

function Act({ t }: { t: number }) {
  const email: StepState = t > 0.55 ? "done" : "waiting";
  const reminder: StepState = t > 0.4 ? "done" : "waiting";
  const calendar: StepState = t > 0.75 ? "skipped" : "waiting";
  const approvedCount = [email, reminder].filter((s) => s === "done").length;
  return (
    <div className="grid h-full gap-6 [&>*]:min-w-0 lg:grid-cols-[1.25fr_1fr]">
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <p className="label">Plan · 3 steps from your note</p>
          <span className="text-[12.5px] text-muted">Nothing runs without your approval</span>
        </div>
        <Step icon={Mail} title="Email Dana: press list for Friday's launch" sub="Via your Gmail · drafted from what was said" state={email} doneLabel="Sent" />
        <motion.div initial={false} animate={{ height: email === "waiting" ? "auto" : 0, opacity: email === "waiting" ? 1 : 0 }} className="overflow-hidden">
          <p className="card-lift rounded-2xl p-4 text-[14px] leading-relaxed text-ink-2">
            Hi Dana — confirming the launch is now Friday. Here&apos;s the press list I promised; let me know if anyone&apos;s missing.
          </p>
        </motion.div>
        <Step icon={Bell} title="Reminder: send the press list" sub="Tue, Dec 1 · 3:00 PM" state={reminder} doneLabel="Created" />
        <Step icon={CalendarDays} title="Move the “Launch” calendar event to Friday" sub="Suggested — you chose not to" state={calendar} doneLabel="" />
      </div>
      <div className="hidden flex-col justify-center rounded-[22px] bg-ink p-6 text-paper lg:flex">
        <p className="text-[13px] text-[#9aa7bd]">Result</p>
        <p className="display mt-2 text-[44px] tabular-nums">{approvedCount} of 3 done</p>
        <ul className="mt-4 space-y-2 text-[14px] text-[#d5ddeb]">
          <li className="flex items-center gap-2"><Dot s={email} /> Email {email === "done" ? "sent from your Gmail" : "waiting for your OK"}</li>
          <li className="flex items-center gap-2"><Dot s={reminder} /> Reminder {reminder === "done" ? "set for Tuesday" : "waiting for your OK"}</li>
          <li className="flex items-center gap-2"><Dot s={calendar} /> Calendar {calendar === "skipped" ? "left unchanged — you skipped it" : "waiting for your OK"}</li>
        </ul>
        <p className="mt-5 border-t border-white/10 pt-4 text-[12.5px] text-[#9aa7bd]">Every step shows whether it actually ran. A draft is never shown as sent.</p>
      </div>
    </div>
  );
}

function Dot({ s }: { s: StepState }) {
  return <span className={cn("size-2 shrink-0 rounded-full", s === "done" ? "bg-[#8cc8ff]" : s === "skipped" ? "bg-[#8592ab]" : "bg-signal")} />;
}

function Step({ icon: Icon, title, sub, state, doneLabel }: { icon: typeof Mail; title: string; sub: string; state: StepState; doneLabel: string }) {
  return (
    <div className={cn("card-lift flex items-center gap-3 rounded-2xl px-4 py-3.5 transition-opacity", state === "skipped" && "opacity-60")}>
      <Icon className="size-4 shrink-0 text-muted" />
      <div className="min-w-0 flex-1">
        <p className={cn("text-[14.5px] leading-snug font-medium md:truncate md:text-[15px]", state === "skipped" && "line-through decoration-1")}>{title}</p>
        <p className="text-[12.5px] text-muted md:truncate">{sub}</p>
      </div>
      <AnimatePresence mode="wait">
        {state === "waiting" ? (
          <motion.span key="w" exit={{ opacity: 0, scale: 0.9 }} className="shrink-0 rounded-full bg-ink px-3.5 py-1.5 text-[12.5px] font-medium text-paper">Approve</motion.span>
        ) : state === "done" ? (
          <motion.span key="d" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex shrink-0 items-center gap-1 rounded-full bg-forest px-3 py-1.5 text-[12.5px] font-medium text-paper"><Check className="size-3.5" /> {doneLabel}</motion.span>
        ) : (
          <motion.span key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex shrink-0 items-center gap-1 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-muted"><CircleSlash className="size-3.5" /> Skipped</motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
