"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, Check, Search, Sparkles } from "lucide-react";
import { AndroidLogo, AppleLogo, WindowsLogo } from "@/components/brand/PlatformLogos";
import { Waveform } from "@/components/marketing/demos/Waveform";
import { DownloadButton } from "@/components/marketing/DownloadButton";
import { VoiceField } from "@/components/marketing/VoiceField";
import { ANDROID_APP_URL, IOS_APP_URL } from "@/lib/storeLinks";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/** One sentence on what it is, then the three jobs it does, each shown working. */
export function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay: number) => ({ initial: reduce ? false : { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease: EASE } } as const);
  return (
    <section className="relative overflow-hidden">
      <VoiceField className="pointer-events-none absolute inset-x-0 top-0 h-[620px] w-full" />
      <div className="relative mx-auto max-w-[1240px] px-5 pt-12 text-center md:px-8 md:pt-16">
        <motion.h1 {...rise(0)} className="display mx-auto text-[52px] leading-[0.98] text-balance sm:text-[80px] lg:text-[100px]">
          Your second brain <span className="serif font-normal italic">for work.</span>
        </motion.h1>
        <motion.p {...rise(0.12)} className="mx-auto mt-6 max-w-[680px] text-[19px] leading-relaxed text-balance text-ink-2 md:text-[22px]">
          ResolveX types what you say, remembers your meetings, and finds the emails you forgot to answer.
        </motion.p>
        <motion.div {...rise(0.22)} className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/signup" className="group inline-flex items-center justify-center gap-2 rounded-full bg-signal px-8 py-4 text-[17px] font-medium text-white transition-transform hover:-translate-y-0.5">
            Start free <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <DownloadButton />
        </motion.div>
        <motion.p {...rise(0.3)} className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[15px] text-ink-2">
          <span>Free plan, no card</span>
          <Link href="/download#mac" className="inline-flex items-center gap-1.5 hover:text-ink"><AppleLogo className="size-3.5" /> Mac</Link>
          <Link href="/download#windows" className="inline-flex items-center gap-1.5 hover:text-ink"><WindowsLogo className="size-3" /> Windows</Link>
          <a href={IOS_APP_URL} className="inline-flex items-center gap-1.5 hover:text-ink"><AppleLogo className="size-3.5" /> iPhone</a>
          <a href={ANDROID_APP_URL} className="inline-flex items-center gap-1.5 hover:text-ink"><AndroidLogo className="size-3.5" /> Android</a>
          <Link href="/signup" className="hover:text-ink">Web</Link>
        </motion.p>
      </div>
      <motion.div {...rise(0.38)} className="relative mx-auto mt-10 grid max-w-[1240px] gap-4 px-5 pb-20 md:mt-12 lg:grid-cols-3 md:px-8 md:pb-28">
        <Job href="#talk" title="Stop typing" sub="Hold a key and talk. Clean text appears in any app." tone="bg-signal text-white" subTone="text-white/85" scene={(s) => <TalkScene s={s} />} />
        <Job href="#remember" title="Stop taking notes" sub="Record a call with no bot. Ask about it any time." tone="bg-ink text-white" subTone="text-[#c4cede]" delay={500} scene={(s) => <AskScene s={s} />} />
        <Job href="#reply" title="Stop forgetting replies" sub="See who is waiting on you. The reply is written for you." tone="bg-[#ffc65c] text-ink" subTone="text-ink/80" delay={1000} scene={(s) => <ReplyScene s={s} />} />
      </motion.div>
    </section>
  );
}

/** Steps 0 to 3, then a long rest on the result, on repeat while visible. */
function useLoop(delay: number) {
  const ref = useRef<HTMLAnchorElement>(null);
  const inView = useInView(ref, { margin: "-10%" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(3); // open on the result, never on an empty card
  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % 4), step === 3 ? 4200 + delay : step === 0 ? 1500 + delay : 1500);
    return () => window.clearTimeout(id);
  }, [inView, reduce, step, delay]);
  return { ref, step: reduce ? 3 : step };
}

function Job({ href, title, sub, tone, subTone, delay = 0, scene }: { href: string; title: string; sub: string; tone: string; subTone: string; delay?: number; scene: (step: number) => ReactNode }) {
  const { ref, step } = useLoop(delay);
  return (
    <a ref={ref} href={href} className={cn("group flex flex-col overflow-hidden rounded-[28px] p-5 text-left md:max-lg:grid md:max-lg:grid-cols-[1fr_1.2fr] md:max-lg:items-center md:max-lg:gap-8 transition-transform duration-500 hover:-translate-y-1 md:p-6", tone)}>
      <div className="pb-6 md:max-lg:pb-0">
      <h2 className="flex items-center justify-between gap-3 text-[27px] leading-tight font-semibold tracking-[-0.035em] lg:text-[30px]">
        {title} <ArrowDown className="size-5 shrink-0 transition-transform group-hover:translate-y-1" />
      </h2>
      <p className={cn("mt-2 text-[16.5px] leading-snug", subTone)}>{sub}</p>
      </div>
      <div className="mt-auto h-[216px] rounded-[20px] lg:h-[262px] xl:h-[216px] md:max-lg:mt-0 bg-white p-4 text-ink" aria-hidden="true">{scene(step)}</div>
    </a>
  );
}

function Pop({ show, children, className }: { show: boolean; children: ReactNode; className?: string }) {
  return <motion.div initial={false} animate={{ opacity: show ? 1 : 0, y: show ? 0 : 10 }} transition={{ duration: show ? 0.5 : 0.15, ease: EASE }} className={className}>{children}</motion.div>;
}

function TalkScene({ s }: { s: number }) {
  return (
    <div className="flex h-full flex-col">
      <p className="text-[13px] text-muted">You say</p>
      <p className="serif mt-1 text-[18px] leading-snug italic">“um, hey Dana, let&apos;s meet Thursday, no wait, Friday at ten”</p>
      <div className="my-3 flex items-center gap-2 text-signal">
        <Waveform active={s < 2} bars={22} className="h-5 w-24" />
        <span className="text-[13px] text-muted">{s < 2 ? "Listening" : "Typed into Gmail"}</span>
      </div>
      <Pop show={s >= 2} className="mt-auto rounded-[14px] bg-paper-2 p-3.5 text-[17px] leading-snug font-medium">Hi Dana, let&apos;s meet Friday at 10.</Pop>
    </div>
  );
}

function AskScene({ s }: { s: number }) {
  return (
    <div className="flex h-full flex-col">
      <p className="flex items-center gap-2.5 rounded-full border border-ink px-4 py-2.5 text-[15.5px]"><Search className="size-4 shrink-0 text-muted" /> What did Dana ask for?</p>
      <Pop show={s >= 1} className="mt-3 rounded-[14px] bg-paper-2 p-3.5">
        <p className="text-[17px] leading-snug font-medium">New pricing for three seats, by Thursday.</p>
      </Pop>
      <Pop show={s >= 2} className="mt-auto">
        <p className="text-[13px] text-muted">From your Tuesday call, 12:04</p>
        <p className="serif text-[16.5px] leading-snug italic">“Can you send pricing for three?”</p>
      </Pop>
    </div>
  );
}

function ReplyScene({ s }: { s: number }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[16.5px] font-semibold">Dana is waiting on you</p>
        <span className="shrink-0 rounded-full bg-brick px-2.5 py-1 text-[12px] font-medium text-white">3 days</span>
      </div>
      <Pop show={s >= 1} className="mt-3 rounded-[14px] bg-paper-2 p-3.5">
        <p className="flex items-center gap-1.5 text-[13px] text-muted"><Sparkles className="size-3.5 text-signal" /> Reply written for you</p>
        <p className="mt-1 text-[16px] leading-snug">Hi Dana, here&apos;s the pricing for three seats, as we discussed.</p>
      </Pop>
      <span className={cn("mt-auto inline-flex items-center gap-1.5 self-start rounded-full px-4 py-2 text-[15px] font-medium text-white transition-colors duration-500", s >= 3 ? "bg-forest" : "bg-signal")}>
        {s >= 3 ? <><Check className="size-4" /> Sent</> : "Send"}
      </span>
    </div>
  );
}
