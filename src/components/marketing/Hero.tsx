"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, Bell, CalendarCheck2, Check, Mail, Search } from "lucide-react";
import { AndroidLogo, AppleLogo, WindowsLogo } from "@/components/brand/PlatformLogos";
import { ANDROID_APP_URL, IOS_APP_URL } from "@/lib/storeLinks";
import { Waveform } from "@/components/marketing/demos/Waveform";
import { VoiceField } from "@/components/marketing/VoiceField";
import { cn } from "@/lib/utils";

const HEADLINE = ["Every call, email and promise,", "remembered and done."];

const MOMENTS = [
  {
    time: "8:30",
    verb: "Close it",
    title: "3 replies you owe, drafted",
    instead: "instead of letting them slip",
  },
  {
    time: "9:12",
    verb: "Speak it",
    title: "Reply to Dana in Gmail",
    instead: "instead of typing it out",
  },
  {
    time: "10:00",
    verb: "Remember it",
    title: "Northwind call on Zoom",
    instead: "instead of taking notes. No bot joins.",
  },
  {
    time: "14:30",
    verb: "Ask it",
    title: "“What did Dana want?”",
    instead: "instead of digging through notes",
  },
  {
    time: "17:45",
    verb: "Get it done",
    title: "Follow-up sent, reminder set",
    instead: "instead of remembering to do it",
  },
];

const STEP_MS = 4200;

export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className="relative overflow-hidden">
      <VoiceField className="pointer-events-none absolute inset-x-0 top-0 h-[760px] w-full" />
      <div className="relative mx-auto max-w-[1240px] px-5 pt-16 md:px-8 md:pt-24">
        <motion.p initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-signal/25 bg-white py-1 pr-1 pl-1 text-[15px] text-ink-2 shadow-[0_10px_30px_-18px_rgba(29,107,255,0.6)] sm:py-1.5 sm:pr-4 sm:pl-1.5 md:text-[16px]">
          <span className="rounded-full bg-signal px-3 py-1 text-[13px] font-semibold whitespace-nowrap text-white md:text-[14px]">Your second brain for work</span>
          <span className="hidden font-medium sm:inline">Mac · Windows · iPhone · Android · Web</span>
        </motion.p>
        <h1 className="display mt-7 text-[44px] leading-[1.02] sm:text-[64px] lg:text-[86px] xl:text-[92px]" aria-label={HEADLINE.join(" ")}>
          {HEADLINE.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]" aria-hidden="true">
              <motion.span
                className={cn("block", i === 1 && "serif font-normal tracking-[-0.035em] italic")}
                initial={reduce ? false : { y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.05, delay: 0.1 + i * 0.14, ease: [0.16, 1, 0.3, 1] }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>
        <div className="mt-9 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end">
          <motion.p initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.5, ease: [0.16, 1, 0.3, 1] }} className="max-w-xl text-[18px] leading-relaxed text-ink-2 md:text-[20px]">
            One app that writes what you say, remembers every call, finds every reply you owe, books the next meeting and follows up for you. In your inbox, your calendar and the AI you already use. <span className="text-ink">You talk. It takes care of the rest.</span>
          </motion.p>
          <motion.div initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.62, ease: [0.16, 1, 0.3, 1] }} className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link href="/signup" className="group inline-flex items-center justify-center gap-2 rounded-full bg-signal px-7 py-4 text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5">
              Start free <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <DownloadButton />
          </motion.div>
        </div>
        <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="mt-5 flex flex-col gap-2 text-[14px] text-muted lg:items-end">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link href="/download#mac" className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink"><AppleLogo className="size-3.5" /> Mac</Link>
            <Link href="/download#windows" className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink"><WindowsLogo className="size-3" /> Windows</Link>
            <a href={IOS_APP_URL} className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink"><AppleLogo className="size-3.5" /> iPhone</a>
            <a href={ANDROID_APP_URL} className="inline-flex items-center gap-1.5 text-ink-2 hover:text-ink"><AndroidLogo className="size-3.5" /> Android</a>
            <Link href="/signup" className="text-ink-2 hover:text-ink">Web</Link>
            <a href="#how" className="inline-flex items-center gap-1 text-ink-2 hover:text-ink">See how it works <ArrowDown className="size-3.5" /></a>
          </p>
          <p>Free plan, no card · Nothing records unless you start it · No bot joins your calls · Every device</p>
        </motion.div>
      </div>
      <motion.div initial={reduce ? false : { opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, delay: 0.75, ease: [0.16, 1, 0.3, 1] }} className="relative mx-auto mt-16 max-w-[1240px] px-5 pb-24 md:px-8">
        <DayWithResolveX />
      </motion.div>
    </section>
  );
}

type Platform = "mac" | "windows" | "ios" | "android" | "phone";

const noSubscribe = () => () => {};
function detectPlatform(): Platform | null {
  const ua = navigator.userAgent;
  const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1; // iPadOS reports itself as a Mac
  if (/iPhone|iPad|iPod/.test(ua) || touchMac) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (window.matchMedia("(max-width: 767px)").matches) return "phone";
  if (/Macintosh|Mac OS X/.test(ua)) return "mac";
  if (/Windows/.test(ua)) return "windows";
  return null;
}

/** Points straight at the right app for the visitor's device; unknown devices get the downloads page. */
function DownloadButton() {
  const os = useSyncExternalStore(noSubscribe, detectPlatform, () => null);
  const win = process.env.NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL;
  const btn: Record<Platform, { href: string; label: string; Logo: typeof AppleLogo | null; size: string }> = {
    ios: { href: IOS_APP_URL, label: "Get it on the App Store", Logo: AppleLogo, size: "size-[18px]" },
    android: { href: ANDROID_APP_URL, label: "Get it on Google Play", Logo: AndroidLogo, size: "size-[18px]" },
    phone: { href: "/download#iphone", label: "Get the phone app", Logo: null, size: "" },
    mac: { href: "/download#mac", label: "Download for Mac", Logo: AppleLogo, size: "size-[18px]" },
    windows: { href: win ?? "/download#windows", label: "Download for Windows", Logo: WindowsLogo, size: "size-4" },
  };
  const b = os ? btn[os] : { href: "/download", label: "Download the app", Logo: null, size: "" };
  return (
    <a href={b.href} className="inline-flex items-center justify-center gap-2.5 rounded-full border border-ink px-7 py-4 text-center text-[16px] font-medium transition-colors hover:bg-ink hover:text-paper">
      {b.Logo && <b.Logo className={b.size} />}
      {b.label}
    </a>
  );
}

function DayWithResolveX() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-15%" });
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!inView || paused) return;
    const id = window.setTimeout(() => {
      setActive((a) => (a + 1) % MOMENTS.length);
      setTick((t) => t + 1);
    }, STEP_MS);
    return () => window.clearTimeout(id);
  }, [inView, paused, active, tick]);

  return (
    <div ref={ref} className="overflow-hidden rounded-[28px] border border-line bg-card shadow-[0_50px_100px_-50px_rgba(11,18,32,0.45)]">
      <div className="flex items-center justify-between border-b border-line-2 px-6 py-4">
        <p className="text-[15px] font-medium">A Tuesday with ResolveX</p>
        <p className="hidden text-[13px] text-muted sm:block">One app. Five jobs you no longer do.</p>
      </div>
      <div className="grid [&>*]:min-w-0 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Phones: a compact row of the five moments, right above the scene they play */}
        <ol className="grid grid-cols-5 border-b border-line-2 lg:hidden [&>li]:min-w-0">
          {MOMENTS.map((m, i) => (
            <li key={m.time}>
              <button
                onClick={() => {
                  setActive(i);
                  setPaused(true);
                }}
                aria-current={active === i}
                className={cn("relative w-full px-0.5 pt-3 pb-3.5 text-center transition-opacity duration-500", active === i ? "bg-paper opacity-100" : i < active ? "opacity-35" : "opacity-75")}
              >
                <span className={cn("block text-[12px] tabular-nums", active === i ? "text-ink" : "text-faint")}>{m.time}</span>
                <span className={cn("serif mt-0.5 block text-[12px] leading-tight italic sm:text-[15px] sm:whitespace-nowrap", active === i ? "text-signal-ink" : "text-muted")}>{m.verb}</span>
                {active === i && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-line-2">
                    <motion.span key={`m-${i}-${tick}-${paused}`} className="block h-full origin-left bg-ink" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: paused ? 0 : STEP_MS / 1000, ease: "linear" }} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
        <p className="border-b border-line-2 px-5 py-3 text-[14.5px] font-medium lg:hidden">
          {MOMENTS[active].title} <span className="font-normal text-muted">· {MOMENTS[active].instead}</span>
        </p>
        <ol className="hidden border-r border-line-2 lg:block">
          {MOMENTS.map((m, i) => (
            <li key={m.time}>
              <button
                onClick={() => {
                  setActive(i);
                  setPaused(true);
                }}
                className={cn("relative grid w-full grid-cols-[64px_1fr] gap-3 border-b border-line-2 px-6 py-5 text-left transition-colors last:border-b-0", active === i ? "bg-paper" : "hover:bg-paper/60")}
              >
                <span className={cn("pt-0.5 text-[14px] tabular-nums transition-colors", active === i ? "text-ink" : "text-faint")}>{m.time}</span>
                <span>
                  <span className={cn("serif block text-[22px] leading-none italic transition-colors", active === i ? "text-signal-ink" : "text-muted")}>{m.verb}</span>
                  <span className={cn("mt-1.5 block text-[16px] font-medium transition-colors", active === i ? "text-ink" : "text-ink-2")}>{m.title}</span>
                  <span className="mt-0.5 block text-[13.5px] text-muted">{m.instead}</span>
                </span>
                {active === i && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-line-2">
                    <motion.span key={`${i}-${tick}-${paused}`} className="block h-full origin-left bg-ink" initial={{ scaleX: 0 }} animate={{ scaleX: paused ? 1 : 1 }} transition={{ duration: paused ? 0 : STEP_MS / 1000, ease: "linear" }} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
        <div className="relative min-h-[400px] bg-paper p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 14, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(4px)" }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="h-full">
              {active === 0 && <CloseScene />}
              {active === 1 && <SpeakScene />}
              {active === 2 && <RememberScene />}
              {active === 3 && <AskScene />}
              {active === 4 && <DoneScene />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function useSteps(count: number, gap: number) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const ids = Array.from({ length: count }, (_, i) => window.setTimeout(() => setStep(i + 1), 250 + i * gap));
    return () => ids.forEach(clearTimeout);
  }, [count, gap]);
  return step;
}

function CloseScene() {
  const step = useSteps(4, 800);
  const loops = [
    { who: "Dana Ruiz", what: "Waiting 3 days for revised pricing", tag: "You owe" },
    { who: "Marco Bell", what: "You promised the deck by Friday", tag: "You owe" },
    { who: "Priya Shah", what: "Quiet for 5 days after your proposal", tag: "Waiting on her" },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between rounded-2xl bg-night px-4 py-3 text-paper">
        <span className="flex items-center gap-2 text-[13.5px]"><Image src="/logos/gmail.svg" alt="" width={16} height={16} /> Inbox Closer · this morning</span>
        <span className="text-[12.5px] text-[#9aa7bd]">142 threads read</span>
      </div>
      <div className="mt-4 space-y-2">
        {loops.map((l, i) => (
          <motion.div key={l.who} initial={{ opacity: 0, y: 8 }} animate={step > i ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3">
            <span className="min-w-0">
              <span className="block text-[12.5px] text-muted">{l.who} · {l.tag}</span>
              <span className="block truncate text-[15px]">{l.what}</span>
            </span>
            <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[12px] transition-colors duration-500", step >= 4 ? "bg-forest text-paper" : "border border-line text-ink-2")}>{step >= 4 ? "Reply drafted" : "Found"}</span>
          </motion.div>
        ))}
      </div>
      <p className="mt-auto pt-6 text-[13.5px] text-muted">Every reply you owe in Gmail or Outlook, drafted in your voice before you open your inbox.</p>
    </div>
  );
}

function SpeakScene() {
  const step = useSteps(3, 1100);
  const text = "Hi Dana, we're moving the launch to Friday so design gets one more day. Could you confirm the press list by Wednesday?";
  return (
    <div className="flex h-full flex-col">
      <div className="rounded-2xl border border-line bg-card">
        <div className="flex items-center gap-2 border-b border-line-2 px-4 py-2.5 text-[13px] text-muted">
          <Image src="/logos/gmail.svg" alt="" width={16} height={16} /> Reply to Dana Ruiz
        </div>
        <p className="min-h-[120px] px-4 py-4 text-[15.5px] leading-relaxed">
          {step >= 2 ? (
            <motion.span initial={{ backgroundColor: "rgba(29,107,255,0.18)" }} animate={{ backgroundColor: "rgba(29,107,255,0)" }} transition={{ duration: 1.4 }} className="rounded">
              {text}
            </motion.span>
          ) : (
            <span className="caret" />
          )}
        </p>
      </div>
      <div className="mt-6 flex justify-center">
        <div className="flex h-12 items-center gap-3 rounded-full bg-night pr-5 pl-4 text-[13.5px] text-paper">
          {step < 2 ? <span className="live-dot" /> : <Check className="size-4 text-[#9fd3b4]" />}
          <Waveform active={step < 2} bars={16} className="h-6 w-20 text-paper" />
          {step < 2 ? "Listening: “um, so hey Dana…”" : "Inserted · fillers removed on your Mac"}
        </div>
      </div>
      <p className="mt-auto pt-6 text-[13.5px] text-muted">Hold one key in any app and talk. About 3× faster than typing.</p>
    </div>
  );
}

function RememberScene() {
  const step = useSteps(4, 850);
  const items = [
    ["Decision", "Launch moves from Thursday to Friday", "12:04"],
    ["You promised", "Send revised pricing to Dana by Thursday", "12:05"],
    ["People", "Dana Ruiz · Arjun Mehta (finance)", "12:07"],
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between rounded-2xl bg-night px-4 py-3 text-paper">
        <span className="flex items-center gap-2 text-[13.5px]"><Image src="/logos/zoom.svg" alt="" width={18} height={18} /> Northwind weekly</span>
        <span className="flex items-center gap-2 text-[12.5px] text-[#9aa7bd]"><span className="live-dot" /> Recording on your Mac · no bot</span>
      </div>
      <div className="mt-4 space-y-2">
        {items.map(([k, v, t], i) => (
          <motion.div key={k} initial={{ opacity: 0, x: 20 }} animate={step > i ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="flex items-center justify-between rounded-xl border border-line bg-card px-4 py-3">
            <span>
              <span className="block text-[12.5px] text-muted">{k}</span>
              <span className="block text-[15px]">{v}</span>
            </span>
            <span className="text-[12px] text-signal-ink tabular-nums">↳ {t}</span>
          </motion.div>
        ))}
      </div>
      <p className="mt-auto pt-6 text-[13.5px] text-muted">Every decision and promise, kept with the exact moment it was said.</p>
    </div>
  );
}

function AskScene() {
  const step = useSteps(2, 1300);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 rounded-2xl border border-ink bg-card px-4 py-3.5 text-[15px]">
        <Search className="size-4 text-muted" /> What did Dana want from us this week?
      </div>
      {step >= 1 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-card p-5 text-[15.5px] leading-relaxed">
          Two things: the launch moved to <span className="serif text-[17px] italic">Friday</span>, and she&apos;s waiting on revised pricing from you by Thursday.{" "}
          <span className="inline-flex size-5 items-center justify-center rounded bg-ink align-middle text-[11px] text-paper">1</span>
          {step >= 2 && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 border-t border-line-2 pt-3 text-[13px] text-muted">
              [1] Northwind weekly · Tue 12:04–12:05 · Dana &amp; you
            </motion.p>
          )}
        </motion.div>
      )}
      <p className="mt-auto pt-6 text-[13.5px] text-muted">Answers come from your own meetings and notes, with the source. If it&apos;s not there, it says so.</p>
    </div>
  );
}

function DoneScene() {
  const step = useSteps(4, 900);
  const rows = [
    { icon: Mail, label: "Follow-up email to Dana", done: "Sent from your Gmail" },
    { icon: Bell, label: "Remind me: call Dana", done: "Friday 9:00 AM" },
    { icon: CalendarCheck2, label: "Send my booking link to Arjun", done: "Booked Wed 13:30" },
  ];
  return (
    <div className="flex h-full flex-col">
      <p className="serif text-[21px] leading-snug italic">“Send Dana the recap, remind me to call her Friday, and get Arjun on my calendar.”</p>
      <div className="mt-4 space-y-2">
        {rows.map((r, i) => {
          const approved = step >= 2 + i;
          return (
            <div key={r.label} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-line bg-card px-4 py-3.5">
              <r.icon className="size-4 text-muted" />
              <span className="flex-1 text-[15px]">{r.label}</span>
              <motion.span layout className={cn("rounded-full px-2.5 py-1 text-[12px] transition-colors duration-500", approved ? "bg-forest text-paper" : "border border-line bg-white text-ink-2")}>
                {approved ? (
                  <span className="flex items-center gap-1"><Check className="size-3" /> {r.done}</span>
                ) : (
                  "Waiting for your OK"
                )}
              </motion.span>
            </div>
          );
        })}
      </div>
      <p className="mt-auto pt-6 text-[13.5px] text-muted">Drafted from what was actually said. Nothing goes out until you approve it.</p>
    </div>
  );
}
