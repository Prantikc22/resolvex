"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, AudioLines, BookOpen, Bot, CalendarCheck, ClipboardPaste, MessageSquareQuote, Search, Sparkles, X, Check } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { SetType } from "@/components/marketing/Reveal";
import { cn } from "@/lib/utils";

const CARDS = [
  {
    icon: AudioLines,
    area: "Writing",
    without: "You type every email, message and doc — one key at a time.",
    with: "You talk. Clean, ready-to-send text lands wherever your cursor is.",
    href: "/features/ai-dictation",
  },
  {
    icon: Bot,
    area: "Meetings",
    without: "You forget to record, scribble notes, or a bot joins and everyone tenses up.",
    with: "Calls are noticed and recorded from your device. No bot. You stay present.",
    href: "/features/meeting-notes",
  },
  {
    icon: MessageSquareQuote,
    area: "Promises",
    without: "“I'll send it by Thursday.” By Thursday, nobody remembers who said it.",
    with: "Every decision and commitment is kept — with the exact quote and time.",
    href: "/features/ai-memory",
  },
  {
    icon: Search,
    area: "Finding things",
    without: "You dig through docs, chats and notes to find what was agreed.",
    with: "Ask in plain words. Get the answer and the source in seconds.",
    href: "/features/ai-memory",
  },
  {
    icon: CalendarCheck,
    area: "Follow-ups",
    without: "The recap, the reminder, the invite — you meant to. They slip.",
    with: "They're drafted from the meeting and waiting for one tap to approve.",
    href: "/features/follow-ups",
  },
  {
    icon: ClipboardPaste,
    area: "Copy & paste",
    without: "You copy, paste, then fix the formatting. Again and again.",
    with: "Paste it the way the next app wants it — tables, lists, emails.",
    href: "/features/smart-paste",
  },
];

export function BeforeAfter() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-30%", once: true });
  const reduce = useReducedMotion();
  const [withRx, setWithRx] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!inView || touched) return;
    const id = window.setTimeout(() => setWithRx(true), reduce ? 0 : 1800);
    return () => window.clearTimeout(id);
  }, [inView, touched, reduce]);

  return (
    <section className="border-t border-line">
      <div ref={ref} className="mx-auto max-w-[1240px] px-5 py-28 md:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="label">Where your week leaks</p>
            <h2 className="display mt-3 max-w-3xl text-[44px] md:text-[72px]">
              <SetType text="See what changes with one second brain." italic={["second", "brain."]} />
            </h2>
          </div>
          <div className="inline-flex self-start rounded-full border border-line bg-card p-1 lg:self-end" role="tablist" aria-label="Compare your week">
            {[false, true].map((v) => (
              <button
                key={String(v)}
                role="tab"
                aria-selected={withRx === v}
                onClick={() => {
                  setTouched(true);
                  setWithRx(v);
                }}
                className={cn("relative rounded-full px-5 py-2.5 text-[14.5px] font-medium transition-colors", withRx === v ? (v ? "text-paper" : "text-ink") : "text-muted hover:text-ink")}
              >
                {withRx === v && <motion.span layoutId="ba-pill" className={cn("absolute inset-0 rounded-full", v ? "bg-ink" : "bg-paper-2")} transition={{ type: "spring", stiffness: 450, damping: 36 }} />}
                <span className="relative">{v ? "With ResolveX" : "Your week today"}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c, i) => (
            <Link
              key={c.area}
              href={c.href}
              className={cn(
                "group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-[22px] border p-6 transition-colors duration-500",
                withRx ? "border-ink bg-ink text-paper" : "border-line bg-card text-ink",
              )}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2.5 text-[14px] font-medium">
                  <span className={cn("grid size-8 place-items-center rounded-lg transition-colors duration-500", withRx ? "bg-night-2 text-paper" : "bg-paper-2 text-ink")} style={{ transitionDelay: `${i * 60}ms` }}>
                    <c.icon className="size-4" strokeWidth={1.8} />
                  </span>
                  {c.area}
                </span>
                <span className={cn("grid size-6 place-items-center rounded-full transition-colors duration-500", withRx ? "bg-signal text-white" : "bg-brick-wash text-brick")} style={{ transitionDelay: `${i * 60}ms` }}>
                  {withRx ? <Check className="size-3.5" /> : <X className="size-3.5" />}
                </span>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={withRx ? "with" : "without"}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className={cn("mt-8 text-[21px] leading-snug tracking-[-0.015em]", withRx ? "font-medium" : "serif text-[23px] italic text-ink-2")}
                >
                  {withRx ? c.with : c.without}
                </motion.p>
              </AnimatePresence>
              <span className={cn("mt-5 inline-flex items-center gap-1 text-[13px] opacity-0 transition-opacity group-hover:opacity-100", withRx ? "text-[#d5ddeb]" : "text-muted")}>
                How it works <ArrowUpRight className="size-3.5" />
              </span>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-[15px] text-ink-2">
          Six jobs. <span className="font-medium text-ink">One app, one memory</span> — so each part already knows what the others heard.
        </p>
      </div>
    </section>
  );
}

const TOOLS = ["Dictation app", "Meeting notetaker", "Notes & docs", "AI chatbot", "To-do list", "Clipboard tool"];

export function OneBrain() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-25%", once: true });
  const reduce = useReducedMotion();
  const [merged, setMerged] = useState(false);
  const [radius, setRadius] = useState(170);
  useEffect(() => {
    const measure = () => ref.current && setRadius(Math.min(170, ref.current.offsetWidth * 0.33));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  useEffect(() => {
    if (!inView) return;
    const id = window.setTimeout(() => setMerged(true), reduce ? 0 : 900);
    return () => window.clearTimeout(id);
  }, [inView, reduce]);
  const angle = (i: number) => (i / TOOLS.length) * Math.PI * 2 - Math.PI / 2;
  return (
    <section className="border-t border-line bg-night text-paper">
      <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-28 md:px-8 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <p className="label !text-[#8592ab]">Why one app</p>
          <h2 className="display mt-3 text-[44px] md:text-[72px]">
            <SetType text="Six apps forget. One brain remembers." italic={["remembers."]} />
          </h2>
          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-[#d5ddeb]">
            Separate tools don&apos;t talk to each other, so you become the glue — copying notes into emails and chasing your own promises. In ResolveX it&apos;s one memory:
          </p>
          <ul className="mt-6 space-y-3 text-[16px]">
            {[
              "The reply you dictate already knows what the meeting decided.",
              "Mid-call, ask about last week's call — and get the quote.",
              "The follow-up writes itself from the conversation, not from scratch.",
            ].map((t) => (
              <li key={t} className="flex gap-3"><Sparkles className="mt-1 size-4 shrink-0 text-signal" />{t}</li>
            ))}
          </ul>
        </div>
        <div ref={ref} className="relative mx-auto aspect-square w-full max-w-[460px]">
          <svg className="absolute inset-0 size-full" viewBox="-230 -230 460 460" aria-hidden="true">
            <motion.circle r={radius} fill="none" stroke="var(--color-night-line)" strokeDasharray="3 7" animate={{ rotate: 360 }} transition={{ duration: 80, repeat: Infinity, ease: "linear" }} />
            {TOOLS.map((_, i) => (
              <motion.line key={i} x1={0} y1={0} x2={Math.cos(angle(i)) * radius} y2={Math.sin(angle(i)) * radius} stroke="var(--color-night-line)" initial={{ opacity: 1 }} animate={{ opacity: merged ? 0 : 1 }} transition={{ duration: 0.6 }} />
            ))}
          </svg>
          {TOOLS.map((t, i) => (
            <motion.span
              key={t}
              className="absolute top-1/2 left-1/2 rounded-full border border-night-line bg-night-2 px-3 py-1.5 text-[12px] whitespace-nowrap text-[#d5ddeb] sm:px-3.5 sm:py-2 sm:text-[13.5px]"
              initial={false}
              style={{ x: `calc(-50% + ${Math.cos(angle(i)) * radius}px)`, y: `calc(-50% + ${Math.sin(angle(i)) * radius}px)` }}
              animate={merged ? { x: "-50%", y: "-50%", opacity: 0, scale: 0.6 } : {}}
              transition={{ duration: 0.9, delay: i * 0.07, ease: [0.65, 0, 0.35, 1] }}
            >
              {t}
            </motion.span>
          ))}
          <motion.div
            className="absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[34px] bg-paper text-ink"
            initial={{ width: 96, height: 96 }}
            animate={merged ? { width: 190, height: 190 } : {}}
            transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.7 }}
          >
            <div className="flex flex-col items-center">
              <LogoMark className="size-16" />
              <AnimatePresence>
                {merged && (
                  <motion.span initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mt-1 text-[22px] font-semibold tracking-[-0.05em]">
                    resolvex
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
          <AnimatePresence>
            {merged && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="absolute inset-x-0 bottom-0 text-center text-[14px] text-[#9aa7bd]">
                <BookOpen className="mr-1.5 inline size-4" /> One memory. Everything connected.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
