"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

const LINES = [
  { t: "11:58", who: "Dana", text: "Press wants the embargo lifted by Friday morning." },
  { t: "12:02", who: "You", text: "Design still needs a day on the onboarding screens." },
  { t: "12:04", who: "Dana", text: "Then let's move the launch to Friday, not Thursday.", mark: "decision" },
  { t: "12:05", who: "You", text: "Agreed. I'll send revised pricing to you by Thursday.", mark: "commitment" },
  { t: "12:07", who: "Dana", text: "Loop in Arjun from finance on the discount tiers.", mark: "person" },
];

const CARDS = [
  { group: "Decision", text: "Launch moves from Thursday to Friday", src: "12:04" },
  { group: "Your commitment", text: "Send revised pricing to Dana — by Thu", src: "12:05" },
  { group: "People", text: "Dana Ruiz · Arjun Mehta (finance)", src: "12:07" },
];

export function MemoryDemo({ active }: { active: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    const ids = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((s, i) => window.setTimeout(() => setStep(s), s === 0 ? 0 : 350 + (i - 1) * 520));
    return () => ids.forEach(clearTimeout);
  }, [active]);
  const query = "What did we decide about the launch?";
  const typed = step >= 7 ? query : "";

  return (
    <div className="grid h-full gap-4 md:grid-cols-[1.15fr_1fr]">
      <div className="rounded-2xl border border-line bg-card p-5">
        <div className="flex items-center justify-between">
          <p className="text-[14px] font-medium">Northwind weekly</p>
          <span className="mono text-[11px] text-muted">Tue · 32 min · 2 voices</span>
        </div>
        <ul className="mt-4 space-y-3">
          {LINES.map((line, i) => (
            <motion.li key={i} initial={false} animate={{ opacity: step > i ? 1 : 0.12, y: step > i ? 0 : 6 }} transition={{ duration: 0.5 }} className="grid grid-cols-[42px_1fr] gap-2 text-[13.5px] leading-snug">
              <span className="mono pt-0.5 text-[11px] text-muted">{line.t}</span>
              <span>
                <span className="text-muted">{line.who} — </span>
                <span className={cn("rounded px-0.5 transition-colors duration-700", step >= 6 && line.mark && "bg-signal-wash")}>{line.text}</span>
              </span>
            </motion.li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-3">
        {CARDS.map((card, i) => (
          <motion.div
            key={card.group}
            initial={false}
            animate={{ opacity: step >= 6 ? 1 : 0, x: step >= 6 ? 0 : 24 }}
            transition={{ duration: 0.6, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-xl border border-line bg-card px-4 py-3"
          >
            <div className="flex items-center justify-between">
              <p className="label">{card.group}</p>
              <span className="mono text-[10.5px] text-signal-ink">↳ {card.src}</span>
            </div>
            <p className="mt-1.5 text-[14px]">{card.text}</p>
          </motion.div>
        ))}
        <div className="mt-auto rounded-xl border border-ink bg-ink p-4 text-paper">
          <div className="flex items-center gap-2 text-[13.5px]">
            <Search className="size-4 text-[#8592ab]" />
            <span className={cn(step === 7 && "caret")}>{typed || <span className="text-[#8592ab]">Ask your memory…</span>}</span>
          </div>
          <AnimatePresence>
            {step >= 8 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
                <p className="mt-3 border-t border-night-line pt-3 text-[14px] leading-relaxed">
                  You moved the launch to <span className="serif text-[16px] italic">Friday</span> so design gets an extra day on onboarding.{" "}
                  <span className="mono rounded bg-night-2 px-1.5 py-0.5 text-[11px] text-[#f5a481]">1</span>
                </p>
                <p className="mono mt-2 text-[11px] text-[#8592ab]">[1] Northwind weekly · Tue · 12:04 — Dana</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
