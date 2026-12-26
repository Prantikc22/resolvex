"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { SetType } from "@/components/marketing/Reveal";

const MESSY = "so umm basically we need to, like, move the launch to friday because design needs uh one more day and can you, you know, check the press list by wednesday?   ";
const CLEAN = "We're moving the launch to Friday so design gets one more day. Could you confirm the press list by Wednesday?   ";
const FILLERS = ["Umm", "like", "you know", "uh", "basically"];

// Paths in a 1200×340 box: speech drifts in from the left, clean text leaves to the right.
const IN_PATH = "M -40 70 C 160 40, 300 300, 520 190";
const OUT_PATH = "M 680 190 C 860 170, 1000 60, 1260 40";

/**
 * Messy speech flows along a curve into the listening pill and comes out the
 * other side as clean, finished text. Fillers pop off the top, struck out.
 */
export function SpeechRibbon() {
  const wrap = useRef<HTMLDivElement>(null);
  const inRef = useRef<SVGTextPathElement>(null);
  const outRef = useRef<SVGTextPathElement>(null);
  const measureIn = useRef<SVGTextElement>(null);
  const measureOut = useRef<SVGTextElement>(null);
  const inView = useInView(wrap, { margin: "-10%" });
  const reduce = useReducedMotion();
  const [filler, setFiller] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const wIn = measureIn.current?.getComputedTextLength() || 900;
    const wOut = measureOut.current?.getComputedTextLength() || 800;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      // Starting offsets are negative so text is always queued before the path start.
      inRef.current?.setAttribute("startOffset", String(((t * 70) % wIn) - wIn));
      outRef.current?.setAttribute("startOffset", String(((t * 62) % wOut) - wOut));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const id = setInterval(() => setFiller((f) => (f + 1) % FILLERS.length), 1600);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, [inView, reduce]);

  return (
    <div ref={wrap} className="relative -mx-[35%] w-[170%] max-w-none select-none md:mx-auto md:w-full md:max-w-[1400px]" aria-hidden="true">
      <svg viewBox="0 10 1200 280" className="w-full overflow-visible">
        <defs>
          <path id="rx-in" d={IN_PATH} />
          <path id="rx-out" d={OUT_PATH} />
        </defs>
        {/* measuring copies, invisible */}
        <text ref={measureIn} className="fill-transparent text-[22px]" x="-9999" y="-9999">{MESSY}</text>
        <text ref={measureOut} className="fill-transparent text-[22px] font-medium" x="-9999" y="-9999">{CLEAN}</text>

        <text className="fill-[#8592ab] text-[22px]">
          <textPath ref={inRef} href="#rx-in" startOffset="0">{MESSY.repeat(3)}</textPath>
        </text>

        <path d={OUT_PATH} className="fill-none stroke-ink" strokeWidth={46} strokeLinecap="round" />
        <text className="fill-paper text-[22px] font-medium" dy="7">
          <textPath ref={outRef} href="#rx-out" startOffset="0">{CLEAN.repeat(3)}</textPath>
        </text>

        {/* the listening pill */}
        <g transform="translate(600 190)">
          <rect x="-96" y="-44" width="192" height="88" rx="44" className="fill-paper stroke-ink" strokeWidth={3} />
          {Array.from({ length: 19 }).map((_, i) => {
            const base = 8 + ((i * 37) % 26);
            return (
              <motion.rect
                key={i}
                x={-72 + i * 8}
                width={3.5}
                rx={1.75}
                className={i === 9 ? "fill-signal" : "fill-ink"}
                initial={{ height: base, y: -base / 2 }}
                animate={reduce ? undefined : { height: [base, base * 0.35 + 6, base * 1.25, base], y: [-base / 2, -(base * 0.35 + 6) / 2, -(base * 1.25) / 2, -base / 2] }}
                transition={{ duration: 1.1 + (i % 4) * 0.18, repeat: Infinity, ease: "easeInOut" }}
              />
            );
          })}
        </g>
      </svg>

      {/* fillers popping off the top, struck through */}
      <div className="pointer-events-none absolute top-[14%] left-1/2 -translate-x-1/2">
        <AnimatePresence mode="popLayout">
          <motion.span
            key={filler}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.45 }}
            className="relative block text-[clamp(16px,2vw,26px)] font-medium text-ink"
          >
            {FILLERS[filler]}
            <motion.span
              className="absolute top-1/2 left-[-6%] h-[3px] w-[112%] origin-left rounded-full bg-signal"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.35, duration: 0.35 }}
            />
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function SpeechBand() {
  return (
    <section className="overflow-hidden border-t border-line pt-20 pb-10 md:py-24">
      <div className="mx-auto max-w-[1240px] px-5 text-center md:px-8">
        <p className="label">How it feels</p>
        <h2 className="display mx-auto mt-4 max-w-3xl text-[36px] md:text-[56px]"><SetType text="Talk like you think. Send what you mean." accent="Send what you mean." /></h2>
      </div>
      <div className="mt-6 md:mt-2">
        <SpeechRibbon />
      </div>
    </section>
  );
}
