"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { applyLocalTransform, suggestTransforms, transforms, type TransformId } from "@/lib/text/smart-paste";
import { cn } from "@/lib/utils";

const CLIPBOARD = `team\ttickets\topen\ndesign\t12\t3\nbackend\t27\t9\nmobile\t8\t1`;

const TARGETS = [
  { app: "Slack", logo: "/logos/slack.svg", transform: "aligned_table" as TransformId },
  { app: "Notion", logo: "/logos/notion.svg", transform: "markdown_table" as TransformId },
  { app: "Google Sheets", logo: "/logos/googlesheets.svg", transform: "csv" as TransformId },
];

/** Runs the real Smart Paste transform code, in your browser. */
export function SmartPasteDemo() {
  const [target, setTarget] = useState(0);
  const t = TARGETS[target];
  const output = useMemo(() => applyLocalTransform(t.transform, CLIPBOARD) ?? "", [t]);
  const suggestions = useMemo(() => suggestTransforms(CLIPBOARD, t.app).slice(0, 4), [t]);

  return (
    <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded-2xl border border-line bg-card p-5">
        <p className="label">On your clipboard · copied from Sheets</p>
        <table className="mono mt-4 w-full text-[13px]">
          <tbody>
            {CLIPBOARD.split("\n").map((row, r) => (
              <tr key={r} className={cn("border-b border-line-2", r === 0 && "text-muted")}>
                {row.split("\t").map((cell, c) => (
                  <td key={c} className="py-2 pr-3">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="label mt-8">Pasting into</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {TARGETS.map((item, i) => (
            <button
              key={item.app}
              onClick={() => setTarget(i)}
              className={cn("flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2.5 text-left text-[13.5px] whitespace-nowrap transition-all", i === target ? "border-ink bg-paper shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-line hover:border-ink-2")}
            >
              <Image src={item.logo} alt="" width={18} height={18} className="shrink-0" />
              <span className="truncate">{item.app === "Google Sheets" ? "Sheets" : item.app}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col rounded-2xl border border-ink bg-night p-5 text-[#d5ddeb]">
        <div className="flex items-center justify-between">
          <p className="label !text-[#8592ab]">
            <span className="keycap dark-keycap mr-1">⌃</span>
            <span className="keycap dark-keycap mr-1">⌥</span>
            <span className="keycap dark-keycap mr-2">V</span> in {t.app}
          </p>
          <span className="mono text-[11px] text-[#9fd3b4]">{transforms[t.transform].local ? "on device · 0 AI calls" : "cloud"}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {suggestions.map((id) => (
            <span key={id} className={cn("rounded-full border px-2.5 py-1 text-[12px]", id === t.transform ? "border-paper bg-paper text-ink" : "border-night-line text-[#9aa7bd]")}>
              {transforms[id].label}
            </span>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.pre
            key={t.app}
            initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mono mt-5 flex-1 overflow-x-auto rounded-xl border border-night-line bg-night-2 p-4 text-[12.5px] leading-[1.75] text-paper"
          >
            {output}
          </motion.pre>
        </AnimatePresence>
        <p className="mt-4 text-[13px] text-[#9aa7bd]">
          Or hold the shortcut and <span className="serif text-[15px] text-paper italic">say what to change</span> — “make this a friendly reply”, pasted the moment you let go.
        </p>
      </div>
    </div>
  );
}
