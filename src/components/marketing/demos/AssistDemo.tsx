"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { MonitorUp, Square } from "lucide-react";
import { cn } from "@/lib/utils";

const CODE = [
  "export function PlanTable({ plans }) {",
  "  const rows = plans.items.map((p) => (",
  "    <Row key={p.id} plan={p} />",
  "  ));",
  "  return <Table>{rows}</Table>;",
  "}",
];

export function AssistDemo({ active }: { active: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    const ids = [0, 1, 2, 3, 4, 5].map((s, i) => window.setTimeout(() => setStep(s), s === 0 ? 0 : 400 + (i - 1) * 900));
    return () => ids.forEach(clearTimeout);
  }, [active]);

  return (
    <div className="relative h-full min-h-[420px] overflow-hidden rounded-2xl border border-line bg-night p-0 text-[#d5ddeb]">
      <div className="flex items-center gap-2 border-b border-night-line px-4 py-2.5 text-[12px]">
        <span className="size-2.5 rounded-full bg-night-line" />
        <span className="size-2.5 rounded-full bg-night-line" />
        <span className="size-2.5 rounded-full bg-night-line" />
        <span className="mono ml-3 text-[#8592ab]">billing/PlanTable.tsx</span>
      </div>
      <pre className="code px-5 py-4 text-[12.5px] leading-[1.9]">
        {CODE.map((line, i) => (
          <div key={i} className={cn("-mx-2 rounded px-2 transition-colors duration-500", step >= 1 && i === 1 && "bg-[#3a1f15]")}>
            <span className="mr-4 inline-block w-4 text-right text-[#55534d]">{i + 1}</span>
            {line}
          </div>
        ))}
      </pre>
      <div className={cn("mono mx-5 rounded-md border px-3 py-2 text-[12px] transition-colors", step >= 1 ? "border-[#5a2a1a] text-[#f5a481]" : "border-night-line text-[#55534d]")}>
        TypeError: Cannot read properties of undefined (reading &apos;map&apos;)
      </div>

      <AnimatePresence>
        {step >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className="absolute right-4 bottom-4 left-4 rounded-2xl border border-line bg-card p-4 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] md:left-auto md:w-[360px]"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 rounded-full bg-signal-wash px-2.5 py-1 text-[11.5px] text-signal-ink">
                <MonitorUp className="size-3.5" /> Sharing this window only
              </span>
              <span className="inline-flex items-center gap-1 text-[11.5px] text-muted">
                <Square className="size-3 fill-current" /> Stop
              </span>
            </div>
            <p className="mt-3 text-[14px] font-medium">Explain this error</p>
            {step >= 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 space-y-2 text-[13.5px] leading-relaxed text-ink-2">
                <p>
                  <code className="code rounded bg-paper-2 px-1 text-[12px]">plans.items</code> is undefined on first render — the API returns an array, so <code className="code rounded bg-paper-2 px-1 text-[12px]">plans</code> has no <code className="code text-[12px]">items</code>.
                </p>
                {step >= 4 && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    You hit the same shape change in last week&apos;s billing refactor notes <span className="mono rounded bg-ink px-1.5 py-0.5 text-[10.5px] text-paper">1</span>
                  </motion.p>
                )}
              </motion.div>
            )}
            {step >= 5 && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mono mt-3 rounded-lg bg-paper-2 px-3 py-2 text-[12px]">
                const rows = (plans ?? []).map(…)
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
