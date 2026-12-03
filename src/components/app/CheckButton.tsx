"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const C = ["var(--color-signal)", "var(--color-moss)", "#f5a524", "var(--color-brick)"];
const BURST: [number, number, string][] = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2;
  return [Math.cos(a) * 18, Math.sin(a) * 18, C[i % 4]];
});

/** A checkbox that draws its tick and pops — finishing things should feel good. */
export function CheckButton({ onDone, label, className }: { onDone: () => void; label: string; className?: string }) {
  const [done, setDone] = useState(false);
  return (
    <motion.button
      type="button"
      aria-label={label}
      onClick={() => {
        if (done) return;
        setDone(true);
        if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(12);
        window.setTimeout(onDone, 650);
      }}
      whileTap={{ scale: 0.85 }}
      animate={done ? { scale: [1, 1.25, 1] } : {}}
      transition={{ duration: 0.35 }}
      className={cn("relative grid size-5 shrink-0 place-items-center rounded-full border-2 transition-colors", done ? "border-moss bg-moss" : "border-faint hover:border-moss", className)}
    >
      <svg viewBox="0 0 16 16" className="size-3" fill="none">
        <motion.path d="M3.5 8.5 L6.5 11.5 L12.5 4.5" stroke="var(--color-paper)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: done ? 1 : 0 }} transition={{ duration: 0.3 }} />
      </svg>
      {done && (
        <>
          <motion.span className="pointer-events-none absolute inset-0 rounded-full border-2 border-moss" initial={{ scale: 1, opacity: 0.7 }} animate={{ scale: 2.2, opacity: 0 }} transition={{ duration: 0.5 }} />
          {BURST.map(([x, y, c], i) => (
            <motion.span key={i} className="pointer-events-none absolute top-1/2 left-1/2 -mt-[3px] -ml-[3px] size-1.5 rounded-full" style={{ background: c }} initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: x, y: y, opacity: 0, scale: 0.4 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }} />
          ))}
        </>
      )}
    </motion.button>
  );
}
