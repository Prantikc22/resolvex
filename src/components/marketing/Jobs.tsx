"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { ArrowRight, CalendarCheck2, ClipboardPaste, Headphones, MonitorUp, Plug, Smartphone } from "lucide-react";
import { ActDemo } from "@/components/marketing/demos/ActDemo";
import { DictationDemo } from "@/components/marketing/demos/DictationDemo";
import { MemoryDemo } from "@/components/marketing/demos/MemoryDemo";
import { InboxCloserPlay } from "@/components/marketing/InboxCloserPlay";
import { Reveal } from "@/components/marketing/Reveal";
import { MeetingDemo } from "@/components/marketing/Story";
import { worksWith } from "@/lib/works-with";
import { cn } from "@/lib/utils";

const WRAP = "mx-auto max-w-[1240px] px-5 md:px-8";
const H2 = "display text-[42px] leading-[1.02] text-balance md:text-[72px]";

function Head({ tag, title, italic, body, href, cta }: { tag: string; title: string; italic: string; body: string; href: string; cta: string }) {
  return (
    <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[1.25fr_1fr] lg:items-end">
      <div>
        <p className="mb-4 text-[16px] font-semibold text-signal-ink">{tag}</p>
        <h2 className={H2}>{title} <span className="serif font-normal italic">{italic}</span></h2>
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
          <Head tag="Stop typing" title="Say it messy." italic="Send it clean." body="Hold one key in any app and talk. The ums disappear, “no wait, Friday” gets fixed, and clean text lands where your cursor is." href="/features/ai-dictation" cta="More about dictation" />
          <Reveal className="mt-12"><DictationDemo /></Reveal>
        </div>
      </section>

      <section id="remember" className="scroll-mt-16 bg-stone py-20 md:py-28">
        <div className={WRAP}>
          <Head tag="Stop taking notes" title="Be in the call." italic="Ask later." body="ResolveX records from your own device, so no bot joins. Then ask anything, and get the answer with the exact quote and time." href="/features/meeting-notes" cta="More about meeting notes" />
          <div className="mt-12 grid gap-4 [&>*]:min-w-0 lg:grid-cols-[1.05fr_1fr]">
            <Reveal><MeetingDemo /></Reveal>
            <motion.div onViewportEnter={() => setMemory(true)} viewport={{ once: true, margin: "-20%" }}><MemoryDemo active={memory} /></motion.div>
          </div>
        </div>
      </section>

      <section id="reply" className="scroll-mt-16 py-20 md:py-28">
        <div className={cn(WRAP, "mb-6")}>
          <Head tag="Stop forgetting replies" title="Nobody left" italic="waiting on you." body="Inbox Closer reads your Gmail or Outlook, finds the people you haven’t answered, and writes each reply. You press Send. Try it here." href="/inbox-closer" cta="More about Inbox Closer" />
        </div>
        <InboxCloserPlay />
      </section>

      <section id="done" className="scroll-mt-16 bg-stone py-20 md:py-28">
        <div className={cn(WRAP, "grid items-center gap-12 [&>*]:min-w-0 lg:grid-cols-[1fr_1.15fr]")}>
          <div>
            <p className="mb-4 text-[16px] font-semibold text-signal-ink">And after the call</p>
            <h2 className={H2}>Say it once. <span className="serif font-normal italic">It’s done.</span></h2>
            <p className="mt-6 max-w-[480px] text-[18px] leading-relaxed text-ink-2 md:text-[19px]">“Send Dana the recap and remind me to call her Friday.” It writes the email and sets the reminder. Nothing goes out until you approve it.</p>
            <Link href="/features/follow-ups" className="group mt-5 inline-flex items-center gap-1.5 text-[16px] font-medium text-signal-ink">More about follow-ups <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
          </div>
          <motion.div onViewportEnter={() => setAct(true)} viewport={{ once: true, margin: "-20%" }}><ActDemo active={act} /></motion.div>
        </div>
      </section>
    </>
  );
}

const MORE: { icon: typeof Plug; title: string; body: ReactNode; href: string }[] = [
  { icon: Headphones, title: "Help during the call", body: "Someone asks a hard question? A private card suggests the answer from your own notes.", href: "/features/meeting-notes" },
  { icon: CalendarCheck2, title: "A booking link", body: "People pick a time that’s really free. The invite goes to both calendars.", href: "/booked" },
  { icon: ClipboardPaste, title: "Smart Paste", body: "Copy a table once. It pastes properly in Slack, Notion or an email.", href: "/features/smart-paste" },
  { icon: MonitorUp, title: "Help with your screen", body: "Select an error, a doc or an email and ask about it.", href: "/features/ai-work-assistant" },
  { icon: Plug, title: "Your memory inside Claude", body: "Claude and Cursor can search your meetings and tasks too.", href: "/linked" },
  { icon: Smartphone, title: "On your phone", body: "Record a thought on a walk. Find it on your computer.", href: "/download" },
];

export function AlsoIncluded() {
  return (
    <section id="mcp" className="scroll-mt-16 py-20 md:py-28">
      <div className={WRAP}>
        <h2 className={H2}>Also in <span className="serif font-normal italic">the same app.</span></h2>
        <ul className="mt-12 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {MORE.map((m) => (
            <li key={m.title} className="border-t border-line">
              <Link href={m.href} className="group flex h-full gap-4 py-7">
                <m.icon className="mt-0.5 size-6 shrink-0 text-signal" strokeWidth={1.8} />
                <span>
                  <span className="flex items-center gap-1.5 text-[20px] font-semibold tracking-[-0.02em]">{m.title} <ArrowRight className="size-4 opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" /></span>
                  <span className="mt-1.5 block text-[16.5px] leading-relaxed text-ink-2">{m.body}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
