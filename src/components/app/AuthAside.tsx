"use client";

import { motion } from "motion/react";
import { Waveform } from "@/components/marketing/demos/Waveform";

const LINES = ["“Move the launch to Friday.”", "Decision saved · Northwind weekly, 12:04", "Draft to Dana ready · not sent", "Reminder: call Dana · Fri 9:00"];

export function AuthAside() {
  return (
    <div className="relative hidden overflow-hidden bg-night p-12 text-paper lg:flex lg:flex-col lg:justify-between">
      <p className="label !text-[#8592ab]">ResolveX</p>
      <div>
        <p className="text-[56px] leading-[1.02] font-semibold tracking-[-0.045em]">Speak it.<br />Remember it.<br />Get it done.</p>
        <div className="mt-12 space-y-3">
          {LINES.map((line, i) => (
            <motion.p key={line} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.35, duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className={i === 0 ? "text-[18px] text-paper" : "mono text-[12.5px] text-[#9aa7bd]"}>
              {line}
            </motion.p>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3 text-[#8592ab]">
        <span className="live-dot" />
        <Waveform active bars={28} className="h-8 w-40 text-paper" />
      </div>
    </div>
  );
}
