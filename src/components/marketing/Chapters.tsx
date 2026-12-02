"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { ActDemo } from "@/components/marketing/demos/ActDemo";
import { AssistDemo } from "@/components/marketing/demos/AssistDemo";
import { MemoryDemo } from "@/components/marketing/demos/MemoryDemo";
import { cn } from "@/lib/utils";

const CHAPTERS = [
  {
    n: "02",
    verb: "Remember",
    title: "Every meeting becomes something you can ask.",
    body: "Record a meeting on purpose and ResolveX transcribes it, pulls out decisions, commitments, people and dates — each linked to the moment it was said. Ask later in plain words and get an answer with its source.",
    points: ["Source-linked to the exact timestamp", "AI-inferred items stay “suggested” until you confirm", "Search, correct, export or delete anything"],
  },
  {
    n: "03",
    verb: "Ask",
    title: "Help with what’s in front of you — only when you share it.",
    body: "Select text or share one window, then ask. ResolveX combines what you’re looking at with what it remembers, so “reply to this using last week’s notes” just works. Nothing is captured until you press the shortcut.",
    points: ["Visible sharing indicator, one-click stop", "Selected text first; screenshots only when you choose", "Password and payment fields are never read"],
  },
  {
    n: "04",
    verb: "Act",
    title: "From “I should follow up” to done — with your approval.",
    body: "Say what needs doing. ResolveX finds the context, drafts the email, prepares the reminder and the calendar invite, and shows you each step. You approve; it executes once, through your own connected accounts, and records exactly what happened.",
    points: ["Proposed → approved → running → done, always visible", "Runs through your Gmail, Calendar, Outlook, Slack", "Failures are reported, never hidden"],
  },
];

export function Chapters() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [index, setIndex] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setIndex(Math.min(CHAPTERS.length - 1, Math.floor(v * CHAPTERS.length))));

  return (
    <section aria-label="How ResolveX works">
      {/* Desktop: pinned stage */}
      <div ref={ref} className="relative hidden lg:block" style={{ height: `${CHAPTERS.length * 110}vh` }}>
        <div className="sticky top-0 flex h-dvh items-center">
          <div className="mx-auto grid w-full max-w-[1240px] grid-cols-[0.85fr_1.15fr] gap-14 px-8">
            <div className="flex flex-col justify-center">
              <div className="flex gap-2">
                {CHAPTERS.map((c, i) => (
                  <div key={c.n} className="h-[3px] w-14 overflow-hidden rounded-full bg-line">
                    <motion.div className="h-full bg-ink" animate={{ width: i < index ? "100%" : i === index ? "100%" : "0%" }} transition={{ duration: 0.6 }} />
                  </div>
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={index} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
                  <p className="mt-8 flex items-baseline gap-3">
                    <span className="mono text-[12px] text-muted">{CHAPTERS[index].n}</span>
                    <span className="serif text-[28px] italic">{CHAPTERS[index].verb}</span>
                  </p>
                  <h3 className="display mt-3 text-[46px]">{CHAPTERS[index].title}</h3>
                  <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-2">{CHAPTERS[index].body}</p>
                  <ul className="mt-7 space-y-2.5 border-t border-line pt-5">
                    {CHAPTERS[index].points.map((p) => (
                      <li key={p} className="flex gap-3 text-[14.5px] text-ink-2">
                        <span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-signal" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="relative h-[560px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={index}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 1.02, filter: "blur(6px)" }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  {index === 0 && <MemoryDemo active />}
                  {index === 1 && <AssistDemo active />}
                  {index === 2 && <ActDemo active />}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet: stacked */}
      <div className="space-y-24 px-5 py-10 md:px-8 lg:hidden">
        {CHAPTERS.map((c, i) => (
          <MobileChapter key={c.n} chapter={c} index={i} />
        ))}
      </div>
    </section>
  );
}

function MobileChapter({ chapter, index }: { chapter: (typeof CHAPTERS)[number]; index: number }) {
  const [active, setActive] = useState(false);
  return (
    <motion.div onViewportEnter={() => setActive(true)} viewport={{ once: true, margin: "-30%" }} className="mx-auto max-w-2xl">
      <p className="flex items-baseline gap-3">
        <span className="mono text-[12px] text-muted">{chapter.n}</span>
        <span className="serif text-[24px] italic">{chapter.verb}</span>
      </p>
      <h3 className="display mt-2 text-[34px]">{chapter.title}</h3>
      <p className="mt-4 text-[16px] leading-relaxed text-ink-2">{chapter.body}</p>
      <div className={cn("mt-8", index === 1 && "h-[440px]")}>
        {index === 0 && <MemoryDemo active={active} />}
        {index === 1 && <AssistDemo active={active} />}
        {index === 2 && <ActDemo active={active} />}
      </div>
    </motion.div>
  );
}
