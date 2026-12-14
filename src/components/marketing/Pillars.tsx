"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CalendarCheck2, Check, Mail } from "lucide-react";
import { ActDemo } from "@/components/marketing/demos/ActDemo";
import { InboxCloserDemo } from "@/components/marketing/InboxCloserDemo";
import { AssistDemo } from "@/components/marketing/demos/AssistDemo";
import { DictationDemo } from "@/components/marketing/demos/DictationDemo";
import { MemoryDemo } from "@/components/marketing/demos/MemoryDemo";
import { Reveal } from "@/components/marketing/Reveal";
import { McpDemo } from "@/components/marketing/demos/McpDemo";
import { SmartPasteDemo } from "@/components/marketing/SmartPasteDemo";
import { MeetingDemo } from "@/components/marketing/Story";
import { cn } from "@/lib/utils";

function PillarHead({ n, verb, title, body, stop, get, href, isNew }: { n: string; verb: string; title: string; body: string; stop: string; get: string; href: string; isNew?: boolean }) {
  return (
    <div>
      <p className="flex items-center gap-2.5 text-[14px] font-medium">
        <span className="grid size-7 place-items-center rounded-full bg-ink text-[12px] text-paper tabular-nums">{n}</span>
        <span className="text-ink-2">{verb}</span>
        {isNew && <span className="rounded-full bg-signal px-2 py-0.5 text-[11px] font-medium text-white">New</span>}
      </p>
      <h3 className="mt-4 max-w-4xl text-[32px] leading-[1.05] font-semibold tracking-[-0.035em] md:text-[48px]">{title}</h3>
      <p className="mt-5 max-w-3xl text-[17px] leading-relaxed text-ink-2 md:text-[18px]">{body}</p>
      <div className="mt-6 flex max-w-3xl flex-col gap-4 border-t border-line pt-5 text-[14.5px] sm:flex-row sm:items-end sm:gap-10">
        <div>
          <p className="text-muted">You stop</p>
          <p className="mt-0.5 font-medium">{stop}</p>
        </div>
        <div>
          <p className="text-muted">You get</p>
          <p className="mt-0.5 font-medium">{get}</p>
        </div>
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-[14px] underline decoration-line underline-offset-4 hover:decoration-ink sm:ml-auto">
          See how it works <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
}

const BOOK_SLOTS = ["9:00", "9:30", "11:00", "13:30", "14:00", "16:30"];

function BookDemo({ active }: { active: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!active) return;
    const ids = [900, 2200, 3300].map((ms, i) => window.setTimeout(() => setStep(i + 1), ms));
    return () => ids.forEach(clearTimeout);
  }, [active]);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
      <div className="rounded-[24px] border border-line bg-card p-5">
        <p className="flex items-center gap-2 text-[13px] text-muted"><Mail className="size-4" /> Follow-up to Arjun, drafted after your call</p>
        <p className="mt-3 text-[15.5px] leading-relaxed">
          Hi Arjun, great talking today. As promised, here&apos;s the revised plan attached. Want to go through it with your team next week? Grab any 30 minutes that suits you:{" "}
          <span className="rounded bg-signal-wash px-1 text-signal-ink">getresolvex.com/book/sam</span>
        </p>
        <p className={cn("mt-4 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] transition-colors duration-500", step >= 1 ? "bg-forest text-paper" : "border border-line text-ink-2")}>
          {step >= 1 ? <><Check className="size-3" /> Sent from your Gmail</> : "Waiting for your OK"}
        </p>
      </div>
      <div className="rounded-[24px] border border-line bg-card p-5">
        <div className="flex items-center gap-3 border-b border-line-2 pb-4">
          <span className="grid size-10 place-items-center rounded-xl bg-ink text-[15px] font-semibold text-paper">S</span>
          <div>
            <p className="text-[12.5px] text-muted">getresolvex.com/book/sam</p>
            <p className="text-[16px] font-semibold">30 minutes with Sam</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {BOOK_SLOTS.map((t, i) => (
            <span key={t} className={cn("rounded-xl border py-2.5 text-center text-[14px] font-medium transition-colors duration-500", step >= 2 && i === 3 ? "border-signal bg-signal text-white" : "border-line")}>{t}</span>
          ))}
        </div>
        <motion.div initial={false} animate={{ opacity: step >= 3 ? 1 : 0, y: step >= 3 ? 0 : 6 }} className="mt-4 flex items-center gap-3 rounded-2xl bg-moss-wash px-4 py-3 text-moss">
          <CalendarCheck2 className="size-5 shrink-0" />
          <p className="text-[14px]"><span className="font-semibold">Arjun booked Wed 13:30.</span> Invite with Meet link on both calendars.</p>
        </motion.div>
      </div>
    </div>
  );
}

export function Pillars() {
  const [memoryActive, setMemoryActive] = useState(false);
  const [actActive, setActActive] = useState(false);
  const [bookActive, setBookActive] = useState(false);
  return (
    <section className="border-t border-line" aria-label="How ResolveX works">
      <div className="mx-auto max-w-[1240px] px-5 pt-28 md:px-8">
        <p className="label">Inside the app</p>
        <h2 className="display mt-3 max-w-4xl text-[44px] md:text-[80px]">
          Five habits. <span className="serif font-normal italic">One app.</span>
        </h2>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-2 md:text-[18px]">Each one replaces a tool you&apos;d pay for separately, or a job you do by hand every day. Together they share one memory, so each gets smarter from the others.</p>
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
            title="Never take notes again. Never lose a promise."
            body="ResolveX notices your Zoom, Meet or Teams call and offers to record it from your Mac — no bot joins. During the call, it quietly suggests answers when you're asked something. Afterwards, decisions, promises and people are kept with the exact quote and time. Ask anything later and get the answer with its source."
            stop="taking notes and arguing about who said what"
            get="every decision and promise, with the exact quote"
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
            title="You ask. It does it."
            body="When you know what needs doing, say it in one sentence: “Send Dana the recap and remind me to call her Friday.” ResolveX finds the meeting, writes the email from what was actually said, sets the reminder and shows you each step. You approve; it runs once, through your own Gmail, Calendar, Outlook or Slack."
            stop="the busywork after every call"
            get="the recap sent and the reminder set, from one sentence"
            href="/features/follow-ups"
          />
          <motion.div className="mx-auto mt-12 max-w-3xl" onViewportEnter={() => setActActive(true)} viewport={{ once: true, margin: "-20%" }}>
            <ActDemo active={actActive} />
          </motion.div>
        </div>

        <div>
          <PillarHead
            n="04"
            verb="Close it"
            isNew
            title="You forgot. It didn't."
            body="“Get it done” handles what you ask for. Inbox Closer catches what you didn't know was slipping. Every morning it reads your Gmail or Outlook and finds every reply you owe, every “I'll send it Friday” you wrote, and everyone who went quiet on you, each with the reply already written from what was said on your calls. One tap sends it."
            stop="deals and clients going cold in your inbox"
            get="a short list of what's slipping, replies already written"
            href="/inbox-closer"
          />
          <Reveal className="mt-12">
            <InboxCloserDemo />
          </Reveal>
        </div>

        <div>
          <PillarHead
            n="05"
            verb="Book it"
            isNew
            title="“Let's find time” becomes a booked meeting."
            body="One link with your real free times from Google Calendar or Outlook. Your follow-up drafts include it automatically, guests pick a slot, and the invite with a video link lands on both calendars. The next meeting is booked before the momentum is gone."
            stop="five emails to agree on one time"
            get="the next meeting booked while they're still keen"
            href="/booked"
          />
          <motion.div className="mt-12" onViewportEnter={() => setBookActive(true)} viewport={{ once: true, margin: "-20%" }}>
            <BookDemo active={bookActive} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const EXTRAS = [
  { id: "paste", label: "Smart Paste", title: "Copy once. Paste it right.", body: "Tables become Markdown in Notion or aligned blocks in Slack; notes become an email. Structure changes happen on your Mac — free and instant." },
  { id: "screen", label: "Help with your screen", title: "Ask about what you're looking at.", body: "Select text or share one snapshot, then ask: explain this error, reply to this email using last week's notes. Nothing is captured until you choose." },
  { id: "ai", label: "Inside your AI", title: "Your memory in Claude, Cursor and Zapier.", body: "Linked connects ResolveX to Claude Code, Claude Desktop or Cursor over MCP: your AI can search your meetings, list replies you owe and add tasks, on your subscription. Signed webhooks send tasks, decisions and bookings to Zapier, Make or n8n." },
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
              <div>
                <McpDemo />
                <Link href="/linked" className="mt-5 inline-flex items-center gap-1 text-[14px] underline decoration-line underline-offset-4 hover:decoration-ink">
                  Also works with Zapier, Make and n8n: see Linked <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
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
