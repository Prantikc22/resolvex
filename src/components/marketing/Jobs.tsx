"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, Mic } from "lucide-react";
import { ActDemo } from "@/components/marketing/demos/ActDemo";
import { DictationDemo } from "@/components/marketing/demos/DictationDemo";
import { MemoryDemo } from "@/components/marketing/demos/MemoryDemo";
import { InboxCloserPlay } from "@/components/marketing/InboxCloserPlay";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { MeetingDemo } from "@/components/marketing/Story";
import { worksWith } from "@/lib/works-with";
import { cn } from "@/lib/utils";

const WRAP = "mx-auto max-w-[1240px] px-5 md:px-8";
const H2 = "display text-[42px] leading-[1.02] text-balance md:text-[72px]";

function Head({ tag, title, accent, body, href, cta }: { tag: string; title: string; accent: string; body: string; href: string; cta: string }) {
  return (
    <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[1.25fr_1fr] lg:items-end">
      <div>
        <p className="mb-4 text-[16px] font-semibold text-signal-ink">{tag}</p>
        <h2 className={H2}><SetType text={`${title} ${accent}`} accent={accent} /></h2>
      </div>
      <div>
        <p className="text-[18px] leading-relaxed text-ink-2 md:text-[19px]">{body}</p>
        <Link href={href} className="group mt-4 inline-flex items-center gap-1.5 text-[16px] font-medium text-signal-ink">{cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
      </div>
    </div>
  );
}

/** The logos of the apps it already works with, in one quiet row. */
export function WorksWithRow() {
  const apps = worksWith.filter((a) => a.status === "live").slice(0, 11);
  return (
    <section className="border-y border-line py-8" aria-label="Works with">
      <div className={cn(WRAP, "flex flex-col items-center gap-x-10 gap-y-5 lg:flex-row lg:justify-between")}>
        <p className="shrink-0 text-[16px] font-medium">Works with what you already use</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 sm:gap-x-8">
          {apps.map((a) => <li key={a.name}><Image src={a.logo} alt={a.name} title={a.name} width={28} height={28} className="size-7" /></li>)}
        </ul>
        <Link href="/integrations" className="shrink-0 text-[15px] text-ink-2 underline decoration-line underline-offset-4 hover:decoration-ink">See all</Link>
      </div>
    </section>
  );
}

export function Jobs() {
  const [memory, setMemory] = useState(false);
  const [act, setAct] = useState(false);
  return (
    <>
      <section id="talk" className="scroll-mt-16 py-20 md:py-28">
        <div className={WRAP}>
          <Head tag="Stop typing" title="Say it messy." accent="Send it clean." body="Hold one key in any app and talk. The ums disappear, “no wait, Friday” gets fixed, and clean text lands where your cursor is." href="/features/ai-dictation" cta="More about dictation" />
          <Reveal className="mt-12"><DictationDemo /></Reveal>
        </div>
      </section>

      <section id="remember" className="scroll-mt-16 bg-stone py-20 md:py-28">
        <div className={WRAP}>
          <Head tag="Stop taking notes" title="Be in the call." accent="Ask later." body="ResolveX records from your own device, so no bot joins. Then ask anything, and get the answer with the exact quote and time." href="/features/meeting-notes" cta="More about meeting notes" />
          <div className="mt-12 grid gap-4 [&>*]:min-w-0 lg:grid-cols-[1.05fr_1fr]">
            <Reveal><MeetingDemo /></Reveal>
            <motion.div onViewportEnter={() => setMemory(true)} viewport={{ once: true, margin: "-20%" }}><MemoryDemo active={memory} /></motion.div>
          </div>
        </div>
      </section>

      <section id="reply" className="scroll-mt-16 py-20 md:py-28">
        <div className={cn(WRAP, "mb-6")}>
          <Head tag="Stop forgetting replies" title="Nobody left" accent="waiting on you." body="Inbox Closer reads your Gmail or Outlook, finds the people you haven’t answered, and writes each reply. You press Send. Included in Pro. Try it here." href="/inbox-closer" cta="More about Inbox Closer" />
        </div>
        <InboxCloserPlay />
      </section>

      <section id="done" className="scroll-mt-16 bg-stone py-20 md:py-28">
        <div className={cn(WRAP, "grid items-center gap-12 [&>*]:min-w-0 lg:grid-cols-[1fr_1.15fr]")}>
          <div>
            <p className="mb-4 text-[16px] font-semibold text-signal-ink">And after the call</p>
            <h2 className={H2}><SetType text="Say it once. It’s done." accent="It’s done." /></h2>
            <p className="mt-6 max-w-[480px] text-[18px] leading-relaxed text-ink-2 md:text-[19px]">“Send Dana the recap and remind me to call her Friday.” It writes the email and sets the reminder. Nothing goes out until you approve it.</p>
            <Link href="/features/follow-ups" className="group mt-5 inline-flex items-center gap-1.5 text-[16px] font-medium text-signal-ink">More about follow-ups <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
          </div>
          <motion.div onViewportEnter={() => setAct(true)} viewport={{ once: true, margin: "-20%" }}><ActDemo active={act} /></motion.div>
        </div>
      </section>
    </>
  );
}

type Extra = { title: string; body: string; tone: string; href: string; cta: string; scene: ReactNode };
const NOTE = "rounded-[14px] bg-white p-3.5 text-[15px] leading-snug text-ink";
const SMALL = "mb-1 text-[12.5px] text-muted";

const EXTRAS: Extra[] = [
  {
    title: "Answers while you’re on a call",
    body: "Someone asks a hard question. Only you see the answer, taken from your own notes.",
    href: "/features/meeting-notes", cta: "See meeting notes", tone: "bg-ink",
    scene: (
      <>
        <p className="self-start rounded-[14px] bg-white/15 px-3.5 py-2.5 text-[15px] text-white">“What price did we agree?”</p>
        <div className={cn(NOTE, "self-end")}><p className={SMALL}>Only you see this</p><b className="font-semibold">$49 a seat, billed yearly.</b><p className="mt-1 text-[12.5px] text-muted">From Tuesday’s call</p></div>
      </>
    ),
  },
  {
    title: "A link to book time with you",
    body: "Send one link. People pick a time you’re really free, and both calendars get the invite.",
    href: "/booked", cta: "See booking", tone: "bg-signal",
    scene: (
      <div className={cn(NOTE, "w-full")}>
        <p className="font-semibold">30 minutes with Sam</p>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[14px] font-medium">{["9:00", "11:00", "13:30"].map((t) => <span key={t} className={cn("rounded-[10px] py-2", t === "13:30" ? "bg-signal text-white" : "bg-paper-2")}>{t}</span>)}</div>
        <p className="mt-3 flex items-center gap-1.5 text-[13.5px] text-ink-2"><Check className="size-4 text-signal" strokeWidth={3} /> Booked. Invite sent.</p>
      </div>
    ),
  },
  {
    title: "Tables that paste properly",
    body: "Copy from a spreadsheet. It lands neatly in Slack, Notion or an email.",
    href: "/features/smart-paste", cta: "See Smart Paste", tone: "bg-[#ffc65c]",
    scene: (
      <>
        <p className="mono self-start rounded-[12px] bg-white/60 px-3 py-2 text-[13px] text-ink/70">team⇥open⇥done design⇥3⇥12</p>
        <table className="w-full overflow-hidden rounded-[14px] bg-white text-left text-[14.5px] text-ink"><tbody>{[["Team", "Open", "Done"], ["Design", "3", "12"], ["Mobile", "1", "8"]].map((r, i) => <tr key={r[0]} className={i ? "border-t border-line" : "font-semibold"}>{r.map((c) => <td key={c} className="px-3.5 py-2">{c}</td>)}</tr>)}</tbody></table>
      </>
    ),
  },
  {
    title: "Help with what’s on your screen",
    body: "Select an error, a document or an email, and ask about it. It looks only when you ask.",
    href: "/features/ai-work-assistant", cta: "See screen help", tone: "bg-[#ffc65c]",
    scene: (
      <>
        <p className="mono self-start rounded-[12px] bg-ink px-3.5 py-2.5 text-[13.5px] text-white">Error: port 3000 is in use</p>
        <div className={cn(NOTE, "self-end")}><p className={SMALL}>What does this mean?</p>Another app is using that port. Close it, or run yours on 3001.</div>
      </>
    ),
  },
  {
    title: "Your meetings, inside Claude",
    body: "Connect once. Claude, Cursor and other AI apps can look things up in your ResolveX memory.",
    href: "/linked", cta: "See connections", tone: "bg-ink",
    scene: (
      <>
        <p className="flex items-center gap-2 self-start rounded-[14px] bg-white/15 px-3.5 py-2.5 text-[15px] text-white"><Image src="/logos/claude.svg" alt="" width={20} height={20} /> What did I promise Dana?</p>
        <div className={cn(NOTE, "self-end")}><b className="font-semibold">Revised pricing, by Thursday.</b><p className="mt-1 text-[12.5px] text-muted">Found in ResolveX</p></div>
      </>
    ),
  },
  {
    title: "Record on your phone",
    body: "Say an idea on a walk, or record a meeting in person. It’s on your computer when you sit down.",
    href: "/download", cta: "Get the phone app", tone: "bg-signal",
    scene: (
      <>
        <p className="flex items-center gap-2.5 self-start rounded-full bg-white/20 px-4 py-2.5 text-[15px] text-white"><Mic className="size-4" /> On your phone, 8:40</p>
        <div className={cn(NOTE, "self-end")}><p className={SMALL}>On your computer, 9:00</p><b className="font-semibold">Idea: a yearly plan for agencies</b></div>
      </>
    ),
  },
];

/** Six more things in the same app, each shown rather than named. */
export function AlsoIncluded() {
  return (
    <section id="mcp" className="scroll-mt-16 py-20 md:py-28">
      <div className={WRAP}>
        <h2 className={H2}><SetType text="Six more things it does." accent="it does." /></h2>
        <p className="mt-5 max-w-[560px] text-[18px] leading-relaxed text-ink-2 md:text-[19px]">Same account, nothing extra to buy.</p>
        <ul className="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {EXTRAS.map((e) => (
            <li key={e.title}>
              <Link href={e.href} className="group flex h-full flex-col">
                <div className={cn("flex h-[212px] flex-col justify-center gap-3 rounded-[24px] p-5 transition-transform duration-500 group-hover:-translate-y-1", e.tone)} aria-hidden="true">{e.scene}</div>
                <span className="mt-5 text-[22px] leading-tight font-semibold tracking-[-0.03em]">{e.title}</span>
                <span className="mt-2 text-[16.5px] leading-relaxed text-ink-2">{e.body}</span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-[15.5px] font-medium text-signal-ink">{e.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
