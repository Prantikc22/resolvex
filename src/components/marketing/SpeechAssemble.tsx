"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Check, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import { SetType } from "@/components/marketing/Reveal";

/**
 * Scroll-driven: the words you actually said float loose across the page.
 * As you scroll, they're pulled into a finished email in reading order,
 * picking up capitals and punctuation on the way; filler words drop away.
 */
type Token = { said: string; written?: string; filler?: boolean };

const TOKENS: Token[] = [
  { said: "so", filler: true }, { said: "umm", filler: true },
  { said: "hey", written: "Hi" }, { said: "dana", written: "Dana," },
  { said: "thanks" }, { said: "for" }, { said: "today", written: "today." },
  { said: "basically", filler: true },
  { said: "we're", written: "We're" }, { said: "moving" }, { said: "the" }, { said: "launch" }, { said: "to" }, { said: "friday", written: "Friday" },
  { said: "because", written: "so" }, { said: "design" }, { said: "needs", written: "gets" },
  { said: "uh", filler: true },
  { said: "one" }, { said: "more" }, { said: "day", written: "day." },
  { said: "like", filler: true }, { said: "you know", filler: true },
  { said: "can", written: "Could" }, { said: "you" }, { said: "confirm" }, { said: "the" }, { said: "press" }, { said: "list" }, { said: "by" }, { said: "wednesday", written: "Wednesday?" },
];

// Deterministic scatter so server and client agree.
function rand(i: number, salt: number) {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

type Pos = { x: number; y: number };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function SpeechAssemble() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const slots = useRef<(HTMLSpanElement | null)[]>([]);
  const reduce = useReducedMotion();
  const [targets, setTargets] = useState<Pos[] | null>(null);
  const [size, setSize] = useState({ w: 1000, h: 600 });
  const [done, setDone] = useState(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setDone(v > 0.8));
  // Function transforms: Motion would otherwise hardware-accelerate scroll-linked opacity and ignore the section offset.
  const cardOpacity = useTransform(scrollYProgress, (v) => 0.35 + 0.65 * clamp01((v - 0.05) / 0.25));

  useLayoutEffect(() => {
    const measure = () => {
      const s = stage.current;
      if (!s) return;
      const box = s.getBoundingClientRect();
      setSize({ w: box.width, h: box.height });
      setTargets(
        TOKENS.map((_, i) => {
          const el = slots.current[i];
          if (!el) return { x: 0, y: 0 };
          const r = el.getBoundingClientRect();
          return { x: r.left - box.left, y: r.top - box.top };
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);

  const showFinal = reduce || done;
  return (
    <section ref={section} className="surface-forest relative h-[230vh] text-paper" aria-label="Spoken words becoming a finished email">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden pt-24 md:pt-28">
        <div className="mx-auto w-full max-w-[1240px] px-5 text-center md:px-8">
          <p className="label !text-forest-ink">How it feels</p>
          <h2 className="display mx-auto mt-3 max-w-3xl text-[34px] md:text-[56px]"><SetType text="Say it messy. Send it clean." accent="Send it clean." /></h2>
        </div>

        <div ref={stage} className="relative mx-auto mt-6 w-full max-w-[1240px] flex-1 px-5 md:px-8">
          {/* The destination: an email being written */}
          <div className="absolute inset-x-5 top-[10%] mx-auto max-w-[680px] md:inset-x-8 md:top-[12%]">
            <motion.div
              style={{ opacity: cardOpacity }}
              className="rounded-[24px] border border-white/40 bg-[#ffffff] p-5 text-ink shadow-[0_60px_120px_-50px_rgba(0,0,0,0.7)] md:p-7"
            >
              <div className="flex items-center justify-between border-b border-line-2 pb-3 text-[13px] text-muted">
                <span>To: Dana Whitfield</span>
                <span className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] transition-colors", showFinal ? "bg-forest text-paper" : "border border-signal/50 text-signal-ink")}>
                  {showFinal ? <><Check className="size-3.5" /> Ready to send</> : <><Mic className="size-3.5" /> Listening…</>}
                </span>
              </div>
              {/* invisible layout of the finished text; tokens fly into these slots */}
              <p className="relative mt-4 text-[17px] leading-[1.9] md:text-[20px]" aria-label="Hi Dana, thanks for today. We're moving the launch to Friday so design gets one more day. Could you confirm the press list by Wednesday?">
                {TOKENS.map((t, i) =>
                  t.filler ? (
                    <span key={i} ref={(el) => { slots.current[i] = el; }} className="absolute top-0 left-1/2" aria-hidden />
                  ) : (
                    <span key={i} aria-hidden>
                      <span ref={(el) => { slots.current[i] = el; }} className="invisible">{t.written ?? t.said}</span>{" "}
                    </span>
                  ),
                )}
              </p>
            </motion.div>
            <motion.p initial={false} animate={{ opacity: showFinal ? 1 : 0, y: showFinal ? 0 : 8 }} transition={{ duration: 0.4 }} className="mt-5 text-center text-[14px] text-forest-ink">
              6 filler words removed · capitals and punctuation added · pasted where your cursor was
            </motion.p>
          </div>

          {targets &&
            TOKENS.map((t, i) => (
              <Word key={i} token={t} index={i} target={targets[i]} size={size} progress={scrollYProgress} reduce={!!reduce} />
            ))}
        </div>
      </div>
    </section>
  );
}

function Word({ token, index, target, size, progress, reduce }: { token: Token; index: number; target: Pos; size: { w: number; h: number }; progress: MotionValue<number>; reduce: boolean }) {
  // Start: scattered around the edges of the stage, away from the email card.
  const side = rand(index, 1) > 0.5 ? 1 : -1;
  const sx = size.w / 2 + side * (size.w * (0.22 + rand(index, 2) * 0.26)) - 40;
  const sy = size.h * (0.04 + rand(index, 3) * 0.86);
  const rot = (rand(index, 4) - 0.5) * 34;
  const start = 0.04 + (index / TOKENS.length) * 0.4;
  const end = start + 0.32;

  const x = useTransform(progress, [start, end], [sx, token.filler ? sx : target.x]);
  const y = useTransform(progress, [start, end], [sy, token.filler ? size.h + 60 : target.y]);
  const rotate = useTransform(progress, [start, end], [rot, token.filler ? rot * 2 : 0]);
  const scale = useTransform(progress, [start, end], [1.35 + rand(index, 5) * 0.5, 1]);
  const opacity = useTransform(progress, (v) => (token.filler ? 1 - clamp01((v - start) / (end - start)) : 1));
  const strike = useTransform(progress, (v) => clamp01((v - start) / 0.08));
  const settle = useTransform(progress, (v) => clamp01((v - (end - 0.04)) / 0.04));
  const saidOpacity = useTransform(progress, (v) => 1 - clamp01((v - (end - 0.04)) / 0.04));

  if (reduce) {
    if (token.filler) return null;
    return (
      <span className="pointer-events-none absolute text-[17px] leading-[1.9] md:text-[20px]" style={{ left: target.x, top: target.y }}>
        {token.written ?? token.said}
      </span>
    );
  }
  return (
    <motion.span className="pointer-events-none absolute top-0 left-0 text-[17px] leading-[1.9] whitespace-nowrap will-change-transform md:text-[20px]" style={{ x, y, rotate, scale, opacity, transformOrigin: "0% 50%" }}>
      {/* spoken form: grey */}
      <motion.span className="relative text-forest-ink/80" style={{ opacity: saidOpacity }}>
        {token.said}
        {token.filler && <motion.span className="absolute top-1/2 left-[-8%] h-[2px] w-[116%] origin-left rounded-full bg-signal" style={{ scaleX: strike }} />}
      </motion.span>
      {/* written form: ink, settles in place */}
      {!token.filler && (
        <motion.span className="absolute top-0 left-0 text-ink" style={{ opacity: settle }}>
          {token.written ?? token.said}
        </motion.span>
      )}
    </motion.span>
  );
}
