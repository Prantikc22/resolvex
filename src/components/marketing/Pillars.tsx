"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ActDemo } from "@/components/marketing/demos/ActDemo";
import { AssistDemo } from "@/components/marketing/demos/AssistDemo";
import { DictationDemo } from "@/components/marketing/demos/DictationDemo";
import { MemoryDemo } from "@/components/marketing/demos/MemoryDemo";
import { Reveal } from "@/components/marketing/Reveal";
import { McpDemo } from "@/components/marketing/demos/McpDemo";
import { SmartPasteDemo } from "@/components/marketing/SmartPasteDemo";
import { MeetingDemo } from "@/components/marketing/Story";
import { cn } from "@/lib/utils";

function PillarHead({ n, verb, title, body, stop, get, href }: { n: string; verb: string; title: string; body: string; stop: string; get: string; href: string }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:gap-12">
      <div>
        <p className="flex items-center gap-2.5 text-[14px] font-medium">
          <span className="grid size-7 place-items-center rounded-full bg-ink text-[12px] text-paper tabular-nums">{n}</span>
          <span className="text-ink-2">{verb}</span>
        </p>
        <h3 className="mt-4 text-[30px] leading-[1.08] font-semibold tracking-[-0.035em] md:text-[42px]">{title}</h3>
      </div>
      <div>
        <p className="text-[17px] leading-relaxed text-ink-2">{body}</p>
        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-[14.5px]">
          <div>
            <dt className="text-muted">You stop</dt>
            <dd className="mt-0.5 font-medium">{stop}</dd>
          </div>
          <div>
            <dt className="text-muted">You get</dt>
            <dd className="mt-0.5 font-medium">{get}</dd>
          </div>
        </dl>
        <Link href={href} className="mt-4 inline-flex items-center gap-1 text-[14px] underline decoration-line underline-offset-4 hover:decoration-ink">
          See how it works <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function Pillars() {
  const [memoryActive, setMemoryActive] = useState(false);
  const [actActive, setActActive] = useState(false);
  return (
    <section className="border-t border-line" aria-label="How ResolveX works">
      <div className="mx-auto max-w-[1240px] px-5 pt-28 md:px-8">
        <p className="label">Inside the app</p>
        <h2 className="display mt-3 max-w-4xl text-[44px] md:text-[80px]">
          Three habits. <span className="serif font-normal italic">One app.</span>
        </h2>
      </div>

      <div className="mx-auto max-w-[1240px] space-y-28 px-5 pt-12 pb-20 md:px-8 md:pt-16">
        <div>
          <PillarHead
            n="01"
            verb="Speak it"
            title="Say it messy. Send it clean."
            body="Hold one key and say it the way you'd say it to a person. ResolveX removes the ums, applies “scratch that”, fixes the punctuation and puts clean text at your cursor — in Gmail, Slack, Notion, your editor. About 3× faster than typing."
            stop="typing out every email and message"
            get="ready-to-send text in seconds"
            href="/features/ai-dictation"
          />
          <Reveal className="mt-12">
            <DictationDemo />
          </Reveal>
        </div>

        <div>
          <PillarHead
            n="02"
            verb="Remember it"
            title="Every call and note becomes memory you can ask."
            body="ResolveX notices your Zoom, Meet or Teams call and offers to record it from your Mac — no bot joins. During the call, it quietly suggests answers when you're asked something. Afterwards, decisions, promises and people are kept with the exact quote and time. Ask anything later and get the answer with its source."
            stop="taking notes and forgetting promises"
            get="a searchable record of what was agreed"
            href="/features/meeting-notes"
          />
          <div className="mt-12 grid gap-4 lg:grid-cols-[1.05fr_1fr]">
            <Reveal>
              <MeetingDemo />
            </Reveal>
            <motion.div onViewportEnter={() => setMemoryActive(true)} viewport={{ once: true, margin: "-20%" }}>
              <MemoryDemo active={memoryActive} />
            </motion.div>
          </div>
        </div>

        <div>
          <PillarHead
            n="03"
            verb="Get it done"
            title="Say what needs doing. Approve. Done."
            body="“Send Dana the recap and remind me to call her Friday.” ResolveX finds the meeting, drafts the email from what was actually said, prepares the reminder, and shows you each step. You approve; it runs once, through your own Gmail, Calendar, Outlook or Slack."
            stop="chasing your own follow-ups"
            get="the follow-up sent while it still matters"
            href="/features/follow-ups"
          />
          <motion.div className="mx-auto mt-12 max-w-3xl" onViewportEnter={() => setActActive(true)} viewport={{ once: true, margin: "-20%" }}>
            <ActDemo active={actActive} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const EXTRAS = [
  { id: "paste", label: "Smart Paste", title: "Copy once. Paste it right.", body: "Tables become Markdown in Notion or aligned blocks in Slack; notes become an email. Structure changes happen on your Mac — free and instant." },
  { id: "screen", label: "Help with your screen", title: "Ask about what you're looking at.", body: "Select text or share one snapshot, then ask: explain this error, reply to this email using last week's notes. Nothing is captured until you choose." },
  { id: "ai", label: "Inside your AI", title: "Your memory in Claude and Cursor.", body: "Connect ResolveX to Claude Code, Claude Desktop or Cursor over MCP. Your AI can search your meetings and notes, and add tasks — on your subscription." },
] as const;

export function Extras() {
  const [tab, setTab] = useState<(typeof EXTRAS)[number]["id"]>("paste");
  const [screenActive, setScreenActive] = useState(false);
  const current = EXTRAS.find((e) => e.id === tab)!;
  return (
    <section id="mcp" className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-28 md:px-8">
        <p className="label">Also in the same app</p>
        <h2 className="display mt-3 max-w-3xl text-[40px] md:text-[64px]">Small things that save you all day.</h2>
        <div className="mt-10 flex flex-wrap gap-2" role="tablist">
          {EXTRAS.map((e) => (
            <button
              key={e.id}
              role="tab"
              aria-selected={tab === e.id}
              onClick={() => {
                setTab(e.id);
                if (e.id === "screen") setScreenActive(true);
              }}
              className={cn("relative rounded-full border px-4 py-2 text-[14.5px] transition-colors", tab === e.id ? "border-ink text-paper" : "border-line text-ink-2 hover:border-ink")}
            >
              {tab === e.id && <motion.span layoutId="extras-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 450, damping: 36 }} />}
              <span className="relative">{e.label}</span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="mt-8">
            {tab === "ai" ? (
              <McpDemo />
            ) : (
              <div className="grid gap-8 [&>*]:min-w-0 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
                <div>
                  <p className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">{current.title}</p>
                  <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{current.body}</p>
                </div>
                <div>
                  {tab === "paste" && <SmartPasteDemo />}
                  {tab === "screen" && <div className="h-[440px]"><AssistDemo active={screenActive || tab === "screen"} /></div>}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
