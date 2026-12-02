"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";

/**
 * "Inside your AI": a Claude Code session that reaches into ResolveX memory
 * over MCP. Lines play in sequence; the setup command sits underneath.
 */
const LINES: { kind: "user" | "tool" | "found" | "act" | "done"; text: string }[] = [
  { kind: "user", text: "Fix the retry bug the way we decided in Tuesday's design review." },
  { kind: "tool", text: "resolvex · search_memory(\"retry policy decision\")" },
  { kind: "found", text: "“Exponential backoff, max 5 tries, no retry on 4xx.” — Design review, Tue 11:20" },
  { kind: "act", text: "Updating client/retry.ts to match the decision…" },
  { kind: "done", text: "Done. Backoff now caps at 5 attempts and skips 4xx responses." },
];

const TOOLS = [
  ["search_memory", "Find what was said, with the source"],
  ["list_recent_meetings", "See your latest calls and notes"],
  ["create_task", "Add a task or reminder you asked for"],
];

const CMD = 'claude mcp add --transport http resolvex https://www.getresolvex.com/api/mcp --header "Authorization: Bearer rxd_…"';

export function McpDemo() {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? LINES.length : 0);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setShown((n) => (n >= LINES.length + 3 ? 0 : n + 1)), 1100);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <div className="grid gap-6 [&>*]:min-w-0 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
      <div className="flex flex-col">
        <p className="text-[30px] leading-tight font-semibold tracking-[-0.03em]">Your memory, inside Claude and Cursor.</p>
        <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink-2">
          Connect once over MCP. Your coding or chat assistant can then look up what was decided in your meetings and notes, with sources — and add tasks you ask for. It uses your ResolveX plan; no extra keys.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {[["claude", "Claude Code & Desktop"], ["cursor", "Cursor"], ["openai", "ChatGPT · soon"]].map(([s, n]) => (
            <span key={s} className="inline-flex items-center gap-2 text-[14px] font-medium whitespace-nowrap">
              <span className="card-lift grid size-9 place-items-center rounded-xl"><Image src={`/logos/${s}.svg`} alt="" width={20} height={20} /></span>
              {n}
            </span>
          ))}
        </div>
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {TOOLS.map(([name, desc]) => (
            <li key={name} className="flex items-baseline justify-between gap-4 py-3">
              <span className="code text-[13px]">{name}</span>
              <span className="text-right text-[14px] text-muted">{desc}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="surface-night flex min-h-[380px] flex-col overflow-hidden rounded-[24px] border border-ink text-paper shadow-[0_50px_100px_-50px_rgba(11,18,32,0.7)]">
        <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="ml-3 text-[12.5px] text-[#9aa7bd]">Claude Code · ~/app</span>
        </div>
        <div className="flex-1 space-y-3 px-5 py-5 text-[14.5px] leading-relaxed">
          <AnimatePresence initial={false}>
            {LINES.slice(0, Math.min(shown, LINES.length)).map((l, i) => (
              <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className={l.kind === "user" ? "text-paper" : l.kind === "found" ? "rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-paper" : l.kind === "done" ? "flex items-center gap-2 text-[#8cc8ff]" : "code text-[13px] text-[#9aa7bd]"}>
                {l.kind === "user" && <span className="mr-2 text-signal">›</span>}
                {l.kind === "done" && <Check className="size-4 shrink-0" />}
                {l.text}
              </motion.p>
            ))}
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-3 border-t border-white/10 bg-black/20 px-5 py-3">
          <code className="code min-w-0 flex-1 truncate text-[12px] text-[#d5ddeb]">{CMD}</code>
          <button
            onClick={() => {
              void navigator.clipboard?.writeText(CMD);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[12px] transition-colors hover:bg-white/10"
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
}
