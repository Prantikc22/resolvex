"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Waveform } from "@/components/marketing/demos/Waveform";
import { cn } from "@/lib/utils";

type Token = { text: string; kind?: "filler" | "correction" | "command" };

const SPOKEN: Token[] = [
  { text: "um", kind: "filler" },
  { text: "so", kind: "filler" },
  { text: "hey" },
  { text: "Dana," },
  { text: "uh,", kind: "filler" },
  { text: "quick" },
  { text: "update" },
  { text: "—" },
  { text: "we're" },
  { text: "gonna" },
  { text: "move" },
  { text: "the" },
  { text: "launch" },
  { text: "to" },
  { text: "Thursday", kind: "correction" },
  { text: "scratch that", kind: "correction" },
  { text: "Friday" },
  { text: "because," },
  { text: "you know,", kind: "filler" },
  { text: "design" },
  { text: "needs" },
  { text: "one" },
  { text: "more" },
  { text: "day" },
  { text: "new paragraph", kind: "command" },
  { text: "can" },
  { text: "you" },
  { text: "confirm" },
  { text: "the" },
  { text: "press" },
  { text: "list" },
  { text: "by" },
  { text: "Wednesday" },
];

const MODES = {
  natural: {
    label: "Natural",
    text: ["Hey Dana, quick update — we're going to move the launch to Friday because design needs one more day.", "Can you confirm the press list by Wednesday?"],
    where: "on device",
  },
  polished: {
    label: "Polished",
    text: ["Hey Dana — quick update: we're moving the launch to Friday so design gets one more day.", "Could you confirm the press list by Wednesday?"],
    where: "one cloud call",
  },
  professional: {
    label: "Professional",
    text: ["Hi Dana,", "A quick update: we're moving the launch to Friday to give the design team one more day.", "Could you please confirm the press list by Wednesday?"],
    where: "one cloud call",
  },
} as const;

type Mode = keyof typeof MODES;
type Phase = "idle" | "listening" | "cleaning" | "inserted";

const SPEAK_MS = 260;

export function DictationDemo({ className }: { className?: string }) {
  const reduce = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { margin: "-20% 0px" });
  const [mode, setMode] = useState<Mode>("natural");
  const [phase, setPhase] = useState<Phase>("idle");
  const [heard, setHeard] = useState(0);
  const [run, setRun] = useState(0);
  const timers = useRef<number[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const start = useCallback(() => {
    clear();
    if (reduce) {
      later(() => {
        setHeard(SPOKEN.length);
        setPhase("inserted");
      }, 0);
      return;
    }
    later(() => {
      setPhase("idle");
      setHeard(0);
    }, 0);
    later(() => setPhase("listening"), 700);
    SPOKEN.forEach((_, i) => later(() => setHeard(i + 1), 900 + i * SPEAK_MS));
    const spoken = 900 + SPOKEN.length * SPEAK_MS;
    later(() => setPhase("cleaning"), spoken + 300);
    later(() => setPhase("inserted"), spoken + 1900);
    later(() => setRun((r) => r + 1), spoken + 7600);
  }, [reduce]);

  useEffect(() => {
    if (!inView) {
      clear();
      return;
    }
    start();
    return clear;
  }, [inView, run, mode, start]);

  // Hold Option to replay, like the real shortcut.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Alt" && !e.repeat && inView) setRun((r) => r + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView]);

  const words = SPOKEN.filter((t) => !t.kind || t.kind === "correction").length;
  const fillers = SPOKEN.filter((t) => t.kind === "filler").length;
  const steps = useMemo(
    () => [
      { on: phase !== "idle", label: phase === "listening" ? "Listening…" : `Heard ${words} words`, note: "push-to-talk, any app" },
      { on: phase === "cleaning" || phase === "inserted", label: `Removed ${fillers} fillers`, note: "on device" },
      { on: phase === "cleaning" || phase === "inserted", label: "Applied “scratch that”", note: "on device" },
      { on: phase === "inserted", label: `${MODES[mode].label} style`, note: MODES[mode].where },
      { on: phase === "inserted", label: "Inserted at cursor in Mail", note: "⌘Z to undo" },
    ],
    [phase, mode, words, fillers],
  );

  return (
    <div ref={root} className={cn("grid gap-6 lg:grid-cols-[1fr_300px] lg:gap-10", className)}>
      <div className="relative">
        {/* App window */}
        <div className="overflow-hidden rounded-[18px] border border-line bg-card shadow-[0_40px_90px_-40px_rgba(11,18,32,0.45)]">
          <div className="flex items-center gap-2 border-b border-line-2 px-4 py-3">
            <span className="size-3 rounded-full bg-line" />
            <span className="size-3 rounded-full bg-line" />
            <span className="size-3 rounded-full bg-line" />
            <span className="ml-3 text-[13px] text-muted">New Message</span>
          </div>
          <div className="divide-y divide-line-2 text-[14px]">
            <div className="flex gap-3 px-5 py-2.5"><span className="w-16 text-muted">To</span><span>dana@northwind.co</span></div>
            <div className="flex gap-3 px-5 py-2.5"><span className="w-16 text-muted">Subject</span><span>Launch timing</span></div>
          </div>
          <div className="min-h-[220px] px-5 py-5 text-[16px] leading-relaxed md:min-h-[240px] md:text-[17px]">
            <AnimatePresence mode="wait">
              {phase === "inserted" ? (
                <motion.div key={`${mode}-${run}`} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.09 } } }} className="space-y-3">
                  {MODES[mode].text.map((line, i) => (
                    <motion.p
                      key={i}
                      variants={{ hidden: { opacity: 0, y: 8, backgroundColor: "rgba(29,107,255,0.18)" }, show: { opacity: 1, y: 0, backgroundColor: "rgba(29,107,255,0)" } }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], backgroundColor: { duration: 1.6, delay: 0.3 } }}
                      className={cn("-mx-1 rounded px-1", i === MODES[mode].text.length - 1 && "caret")}
                    >
                      {line}
                    </motion.p>
                  ))}
                </motion.div>
              ) : (
                <motion.p key="empty" exit={{ opacity: 0 }} className="caret text-faint" />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Live transcript ribbon */}
        <div className="pointer-events-none absolute inset-x-4 bottom-[88px] flex justify-center md:inset-x-12">
          <AnimatePresence>
            {(phase === "listening" || phase === "cleaning") && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-[560px] rounded-xl border border-line bg-paper/95 px-4 py-3 text-[13.5px] leading-[1.7] text-ink-2 shadow-sm backdrop-blur"
              >
                {SPOKEN.slice(0, heard).map((token, i) => {
                  const struck = phase === "cleaning" && (token.kind === "filler" || token.kind === "correction");
                  if (token.kind === "command")
                    return (
                      <span key={i} className={cn("mono mx-0.5 rounded bg-paper-2 px-1.5 py-0.5 text-[11px] transition-opacity", phase === "cleaning" && "opacity-40")}>
                        ¶ new paragraph
                      </span>
                    );
                  return (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: struck ? 0.35 : 1 }}
                      className={cn("relative mr-[0.3em] inline-block", struck && "text-signal-ink")}
                    >
                      {token.text}
                      {struck && (
                        <motion.span
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.35, delay: (i % 6) * 0.05 }}
                          className="absolute inset-x-0 top-1/2 h-[1.5px] origin-left bg-signal"
                        />
                      )}
                    </motion.span>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* The ResolveX HUD */}
        <div className="absolute inset-x-0 bottom-5 flex justify-center">
          <AnimatePresence>
            {phase !== "idle" && (
              <motion.div
                layout
                initial={{ opacity: 0, y: 16, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="flex h-12 items-center gap-3 rounded-full bg-night pr-4 pl-3 text-[13px] text-paper shadow-[0_18px_40px_-14px_rgba(0,0,0,0.6)]"
              >
                {phase === "listening" && <span className="live-dot" />}
                {phase === "cleaning" && <span className="size-2 animate-spin rounded-full border border-paper/40 border-t-paper" />}
                {phase === "inserted" && <Check className="size-4 text-[#9fd3b4]" />}
                <Waveform active={phase === "listening"} bars={18} className="h-7 w-[90px] text-paper" />
                <span className="mono text-[12px] whitespace-nowrap text-[#d5ddeb]">
                  {phase === "listening" ? "Listening" : phase === "cleaning" ? "Cleaning up" : `Inserted · ${MODES[mode].text.join(" ").split(/\s+/).length} words`}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* What just happened */}
      <div className="flex flex-col justify-between gap-6">
        <div>
          <p className="label">Writing style</p>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Writing style">
            {(Object.keys(MODES) as Mode[]).map((m) => (
              <button
                key={m}
                role="radio"
                aria-checked={mode === m}
                onClick={() => {
                  setMode(m);
                  setRun((r) => r + 1);
                }}
                className={cn("rounded-full border px-3.5 py-1.5 text-[13px] transition-colors", mode === m ? "border-ink bg-ink text-paper" : "border-line hover:border-ink")}
              >
                {MODES[m].label}
              </button>
            ))}
          </div>
        </div>
        <ol className="space-y-0 border-t border-line">
          {steps.map((step, i) => (
            <li key={i} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <span className={cn("flex items-baseline gap-3 text-[14px] transition-colors duration-500", step.on ? "text-ink" : "text-faint")}>
                <span className="mono text-[11px] text-muted">0{i + 1}</span>
                {step.label}
              </span>
              <span className={cn("mono text-[11px] whitespace-nowrap transition-colors duration-500", step.on ? "text-signal-ink" : "text-faint")}>{step.note}</span>
            </li>
          ))}
        </ol>
        <button onClick={() => setRun((r) => r + 1)} className="inline-flex items-center gap-2 self-start text-[13px] text-muted hover:text-ink">
          <RotateCcw className="size-3.5" /> Replay — or press <span className="keycap">⌥</span>
        </button>
      </div>
    </div>
  );
}
