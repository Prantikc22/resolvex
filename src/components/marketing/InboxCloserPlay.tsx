"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import { InboxCloserIcon } from "@/components/brand/InboxCloserIcon";
import { cn } from "@/lib/utils";

type Mail = { id: string; from: string; subject: string; text: string; age: string; loop?: { side: "owe" | "wait"; reason: string; badge: string; draft: string; from?: string } };

const MAIL: Mail[] = [
  { id: "news", from: "Product Weekly", subject: "12 launches you missed", text: "Plus: the one everyone is talking about", age: "1h" },
  {
    id: "dana", from: "Dana Whitfield", subject: "Re: Q1 renewal", text: "Could you send the revised pricing before our Thursday call?", age: "2d",
    loop: { side: "owe", reason: "Dana is waiting for the revised pricing", badge: "Due Thursday", from: "Pricing found in your Tuesday call", draft: "Hi Dana, here’s the revised pricing: three seats on the annual plan, with onboarding included, as we discussed on Tuesday. Happy to walk through it on Thursday." },
  },
  { id: "rec", from: "Stripe", subject: "Your receipt", text: "Receipt for $49.00", age: "2d" },
  {
    id: "marco", from: "Marco Ruiz", subject: "Deck for the board", text: "You: I’ll send the deck over by Friday.", age: "4d",
    loop: { side: "owe", reason: "You promised Marco the deck by Friday", badge: "Overdue", draft: "Hi Marco, sorry this slipped past Friday. The deck is attached. Slide 6 has the numbers you asked about. Shout if anything needs changing." },
  },
  { id: "cal", from: "Calendar", subject: "Accepted: Design sync", text: "Alex accepted your invitation", age: "5d" },
  {
    id: "priya", from: "Priya Shah", subject: "Partnership proposal", text: "You: Would Tuesday or Wednesday work to review it?", age: "5d",
    loop: { side: "wait", reason: "Priya hasn’t answered for 5 days", badge: "Gone quiet", draft: "Hi Priya, just floating this back up. Does Tuesday or Wednesday still work for a quick look at the proposal? Any time suits me." },
  },
  { id: "sale", from: "Deskware", subject: "Last chance: 40% off", text: "Ends at midnight", age: "6d" },
];
const LOOPS = MAIL.filter((m) => m.loop);

type Phase = "inbox" | "scanning" | "sorted";

/** A small working copy of Inbox Closer. It scans by itself, writes the first reply, then hands over to the visitor. */
export function InboxCloserPlay() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-200px" });
  const [phase, setPhase] = useState<Phase>("inbox");
  const [sent, setSent] = useState<string[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [words, setWords] = useState(0);

  const left = LOOPS.filter((m) => !sent.includes(m.id));
  const active = left.find((m) => m.id === open);
  const total = active?.loop?.draft.split(" ").length ?? 0;
  const done = phase === "sorted" && left.length === 0;

  useEffect(() => {
    if (!inView || phase === "sorted") return;
    const id = window.setTimeout(() => {
      if (phase === "inbox") return setPhase("scanning");
      setPhase("sorted");
      setSent([]);
    }, reduce ? 0 : phase === "inbox" ? 1300 : 1500);
    return () => window.clearTimeout(id);
  }, [inView, phase, reduce]);

  // The first reply writes itself, so the point lands without a click.
  useEffect(() => {
    if (phase !== "sorted" || open || sent.length) return;
    const id = window.setTimeout(() => { setWords(0); setOpen(LOOPS[0].id); }, reduce ? 0 : 1500);
    return () => window.clearTimeout(id);
  }, [phase, open, sent.length, reduce]);

  useEffect(() => {
    if (!active || words >= total) return;
    const id = window.setTimeout(() => setWords((w) => (reduce ? total : w + 1)), reduce ? 0 : 55);
    return () => window.clearTimeout(id);
  }, [active, words, total, reduce]);

  const draft = (id: string) => { setWords(0); setOpen(id); };
  const send = (id: string) => { setSent((s) => [...s, id]); setOpen(null); };
  const again = () => { setOpen(null); setSent([]); setWords(0); setPhase("inbox"); };

  const say = done ? "That’s the whole job. Three people heard back."
    : phase === "inbox" ? "Seven emails. Who is actually waiting on you?"
    : phase === "scanning" ? "Reading…"
    : active && words >= total ? "Your turn. Read it, then tap Send."
    : active ? "Writing the reply for you…"
    : sent.length ? "Now the next one. Tap Draft." : "Three matter. The rest is noise.";

  const owe = left.filter((m) => m.loop?.side === "owe").length;
  return (
    <div ref={ref}>
      <p aria-live="polite" className="mx-auto max-w-[1240px] px-5 text-[18px] text-ink-2 md:px-8 md:text-[20px]">{say}</p>
      <div className="relative mx-auto mt-8 max-w-[1320px] overflow-hidden bg-[#80b9f6] px-3 py-10 sm:rounded-[28px] md:px-10 md:py-16 lg:mx-auto lg:w-[calc(100%-48px)]">
        <div className="absolute inset-0 bg-[url(/inbox-closer/day.webp)] bg-cover bg-[position:85%_100%] [image-rendering:pixelated]" />
        <div className={cn("absolute inset-0 bg-[url(/inbox-closer/night.webp)] bg-cover bg-[position:85%_100%] transition-opacity duration-1000 [image-rendering:pixelated]", done ? "opacity-100" : "opacity-0")} />

        <div className="relative mx-auto flex h-[640px] max-w-[760px] flex-col overflow-hidden rounded-[22px] bg-paper-2 text-ink shadow-[0_0_0_1px_rgba(11,18,32,0.14),0_50px_80px_-40px_rgba(6,20,60,0.75)] md:h-[600px]">
          <div className="flex items-center justify-between gap-3 bg-ink px-4 py-3.5 text-paper md:px-6">
            <span className="flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.02em] md:text-[18px]"><InboxCloserIcon className="size-8" /> Inbox Closer</span>
            <span className="flex gap-4 text-[13px] text-[#c4cede] md:text-[14px]">
              {phase === "sorted" ? (
                <>
                  <span><Count n={owe} className="text-paper" /> you owe</span>
                  <span><Count n={left.length - owe} className="text-paper" /> waiting</span>
                  <span className="hidden sm:inline"><Count n={sent.length} className="text-[#8fd3a8]" /> closed</span>
                </>
              ) : <span>{phase === "scanning" ? "Scanning" : "7 new"}</span>}
            </span>
          </div>

          <div className="relative flex-1 overflow-hidden p-3 md:p-4">
            <AnimatePresence initial={false}>
              {(phase === "sorted" ? left : MAIL).map((m) => {
                const loop = phase === "sorted" ? m.loop : undefined;
                const isOpen = active?.id === m.id;
                return (
                  <motion.article
                    key={m.id}
                    layout={reduce ? false : "position"}
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0, x: 0 }}
                    exit={sent.includes(m.id) ? { opacity: 0, x: 420, rotate: 3 } : { opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className={cn("mb-2 rounded-[16px] bg-card shadow-[0_0_0_1px_var(--color-line)]", loop ? "p-4" : "px-4 py-2.5")}
                  >
                    <div className="flex items-center justify-between gap-3 text-[13px] text-muted">
                      <span className="flex min-w-0 items-center gap-2 font-medium text-ink">
                        {loop && <span className="grid size-7 shrink-0 place-items-center rounded-full bg-signal text-[12px] font-semibold text-white">{m.from[0]}</span>}
                        <span className="truncate text-[14px]">{m.from}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-2">
                        {loop && <span className={cn("rounded-full px-2.5 py-1 text-[12px] font-medium", loop.badge === "Overdue" ? "bg-brick text-white" : loop.side === "wait" ? "bg-ink text-white" : "bg-[#ffb52e] text-ink")}>{loop.badge}</span>}
                        {m.age}
                      </span>
                    </div>
                    {loop ? (
                      <>
                        <p className="mt-2 text-[17px] leading-snug font-semibold tracking-[-0.02em] md:text-[18px]">{loop.reason}</p>
                        {!isOpen && !active && <p className="serif mt-0.5 truncate text-[16px] text-ink-2 italic">“{m.text.replace(/^You: /, "")}”</p>}
                        {isOpen ? (
                          <div className="mt-3 rounded-[14px] bg-paper-2 p-3.5">
                            <p className="flex items-center gap-1.5 text-[13px] text-muted"><Sparkles className="size-3.5 text-signal" /> {loop.from ?? "Written in your voice"}</p>
                            <p className="mt-2 min-h-[116px] text-[15px] leading-relaxed sm:min-h-[76px]">
                              <span className="sr-only">{loop.draft}</span>
                              <span aria-hidden="true" className={words < total ? "caret" : ""}>{loop.draft.split(" ").slice(0, words).join(" ")}</span>
                            </p>
                            <button type="button" onClick={() => send(m.id)} disabled={words < total} className="mt-3 rounded-full bg-signal px-5 py-2.5 text-[15px] font-medium text-white transition-[opacity,transform] active:scale-95 disabled:opacity-40">Send reply</button>
                          </div>
                        ) : !active && (
                          <button type="button" onClick={() => draft(m.id)} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-signal px-4 py-2 text-[14px] font-medium text-white transition-transform active:scale-95"><Sparkles className="size-3.5" /> {loop.side === "wait" ? "Draft a nudge" : "Draft reply"}</button>
                        )}
                      </>
                    ) : (
                      <p className="mt-0.5 truncate text-[14px] text-ink-2"><span className="text-ink">{m.subject}</span> · {m.text}</p>
                    )}
                  </motion.article>
                );
              })}
            </AnimatePresence>
            {phase === "scanning" && !reduce && (
              <motion.div initial={{ top: "-4%" }} animate={{ top: "102%" }} transition={{ duration: 1.4, ease: "linear" }} className="pointer-events-none absolute inset-x-0 h-1 bg-signal shadow-[0_0_26px_8px_rgba(29,107,255,0.45)]" />
            )}
            {done && (
              <motion.div initial={reduce ? false : { opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduce ? 0 : 0.35, duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0 grid place-content-center justify-items-center px-6 text-center">
                <InboxCloserIcon className="size-24" />
                <p className="mt-6 text-[32px] leading-tight font-semibold tracking-[-0.04em] text-balance md:text-[40px]">Nobody is <span className="serif font-normal italic">waiting on you.</span></p>
                <button type="button" onClick={again} className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-2.5 text-[15px] font-medium hover:border-ink"><RotateCcw className="size-4" /> Play it again</button>
              </motion.div>
            )}
          </div>
        </div>
        <AnimatePresence>
          {sent.length > 0 && !done && (
            <motion.p key={sent.length} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute bottom-14 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-[14px] font-medium whitespace-nowrap text-paper md:bottom-20">
              <Check className="size-4 text-[#8fd3a8]" /> Reply sent to {LOOPS.find((m) => m.id === sent[sent.length - 1])?.from}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-4 px-5 text-center text-[13.5px] text-muted">A demo with made-up emails. Nothing is really sent.</p>
    </div>
  );
}

function Count({ n, className }: { n: number; className?: string }) {
  return <motion.b key={n} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={cn("inline-block font-semibold tabular-nums", className)}>{n}</motion.b>;
}
