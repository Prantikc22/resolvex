"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";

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
        window.setTimeout(onDone, 420);
      }}
      whileTap={{ scale: 0.85 }}
      animate={done ? { scale: [1, 1.25, 1] } : {}}
      transition={{ duration: 0.35 }}
      className={cn("relative grid size-[18px] shrink-0 place-items-center rounded-md border transition-colors", done ? "border-moss bg-moss" : "border-ink-2 hover:border-ink", className)}
    >
      <svg viewBox="0 0 16 16" className="size-3" fill="none">
        <motion.path d="M3.5 8.5 L6.5 11.5 L12.5 4.5" stroke="var(--color-paper)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: done ? 1 : 0 }} transition={{ duration: 0.3 }} />
      </svg>
      {done && (
        <motion.span className="pointer-events-none absolute inset-0 rounded-md border-2 border-moss" initial={{ scale: 1, opacity: 0.7 }} animate={{ scale: 2.2, opacity: 0 }} transition={{ duration: 0.5 }} />
      )}
    </motion.button>
  );
}
