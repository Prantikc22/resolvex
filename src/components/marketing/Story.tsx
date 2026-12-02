"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { ArrowUpRight, Bell, Check } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { Waveform } from "@/components/marketing/demos/Waveform";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Logo marquee                                                        */
/* ------------------------------------------------------------------ */

const WORKS_IN = [
  ["gmail", "Gmail"],
  ["slack", "Slack"],
  ["notion", "Notion"],
  ["googledocs", "Google Docs"],
  ["zoom", "Zoom"],
  ["googlemeet", "Google Meet"],
  ["microsoft_teams", "Teams"],
  ["linear", "Linear"],
  ["cursor", "Cursor"],
  ["claude", "Claude"],
  ["openai", "ChatGPT"],
  ["outlook", "Outlook"],
  ["googlesheets", "Sheets"],
  ["webex", "Webex"],
] as const;

export function LogoMarquee() {
  const row = [...WORKS_IN, ...WORKS_IN];
  return (
    <div className="relative overflow-hidden py-2" aria-label="Works in Gmail, Slack, Notion, Docs, Zoom, Google Meet, Teams, Linear, Cursor, Claude, ChatGPT and more">
      <div className="flex w-max animate-[rx-marquee_40s_linear_infinite] gap-10 hover:[animation-play-state:paused]">
        {row.map(([slug, name], i) => (
          <span key={`${slug}-${i}`} className="group flex items-center gap-2.5 text-[15px] whitespace-nowrap text-muted transition-colors hover:text-ink">
            <Image src={`/logos/${slug}.svg`} alt="" width={22} height={22} className="opacity-70 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0" />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Speed race                                                          */
/* ------------------------------------------------------------------ */

const SENTENCE =
  "Hi Dana — quick update: we're moving the launch to Friday so design gets one more day. Could you confirm the press list by Wednesday? I'll send the revised pricing on Thursday. Thanks!";

export function SpeedRace() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-25%" });
  const reduce = useReducedMotion();
  const [t, setT] = useState(0);
  const words = SENTENCE.split(" ");
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      const id = window.setTimeout(() => setT(30), 0);
      return () => window.clearTimeout(id);
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const seconds = ((now - start) / 1000) * 3; // 3× playback
      setT(Math.min(seconds, 60));
      if (seconds < 60) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce]);
  const typed = Math.min(words.length, Math.floor((t * 40) / 60));
  const spoken = Math.min(words.length, Math.floor((t * 150) / 60));
  const lanes = [
    { label: "Typing", wpm: 40, count: typed, dark: false },
    { label: "Speaking with ResolveX", wpm: 150, count: spoken, dark: true },
  ];
  return (
    <section ref={ref} className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-28 md:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <p className="label">Speed</p>
            <h2 className="display mt-4 text-[56px] md:text-[104px]">
              <SetType text="3× faster" /> <span className="serif block font-normal tracking-[-0.03em] italic">than typing.</span>
            </h2>
          </div>
          <p className="max-w-md text-[17px] leading-relaxed text-ink-2">
            Most people type around 40 words a minute and speak around 150. ResolveX closes the gap — and cleans up what you said so it reads like you wrote it.
          </p>
        </div>
        <div className="mt-14 space-y-3">
          {lanes.map((lane) => (
            <div key={lane.label} className={cn("rounded-2xl border p-5 md:p-6", lane.dark ? "border-ink bg-ink text-paper" : "border-line bg-card")}>
              <div className="flex items-baseline justify-between gap-4">
                <p className={cn("label", lane.dark && "!text-[#9aa7bd]")}>{lane.label}</p>
                <p className="mono text-[13px]">
                  <span className="display text-[28px] tabular-nums">{lane.wpm}</span> wpm
                  <span className={cn("ml-3", lane.dark ? "text-[#9aa7bd]" : "text-muted")}>{lane.count >= words.length ? `done in ${Math.round((words.length / lane.wpm) * 60)}s` : `${Math.round(t)}s`}</span>
                </p>
              </div>
              <p className="mt-3 min-h-[3.4em] text-[16px] leading-relaxed md:text-[18px]">
                {words.slice(0, lane.count).join(" ")}
                {lane.count < words.length && <span className="caret" />}
                {lane.count >= words.length && lane.dark && <Check className="ml-2 inline size-5 text-[#9fd3b4]" />}
              </p>
            </div>
          ))}
        </div>
        <p className="mono mt-4 text-[11px] text-muted">Average speeds; your mileage will vary. Animation plays at 3× real time.</p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The real pain                                                       */
/* ------------------------------------------------------------------ */

const PAINS: [string, string, string][] = [
  ["You type the same thoughts all day.", "Hold a key and talk in any app. Fillers, false starts and “scratch that” are handled on your Mac.", "/features/ai-dictation"],
  ["You forget to hit record — or a bot joins and everyone goes quiet.", "ResolveX notices the Zoom, Meet or Teams call and offers to record from your Mac. No bot. Nothing starts without you.", "/features/meeting-notes"],
  ["By Thursday, nobody remembers who promised what.", "Decisions and commitments are pulled out with the exact quote and timestamp, and stay searchable.", "/features/ai-memory"],
  ["The follow-up you meant to send never got sent.", "It's drafted from what was said, with the reminder and the invite, waiting for one approval.", "/features/follow-ups"],
  ["Copy, paste, fix the formatting, repeat.", "Smart Paste reshapes tables, lists and notes for the app you're pasting into — instantly, locally.", "/features/smart-paste"],
  ["Your AI tools don't know anything about your work.", "Claude, Cursor and other MCP apps can search your ResolveX memory — with your permission.", "/features/ai-memory"],
  ["AI notes that sound confident and are wrong.", "Every answer cites its source. When nothing supports it, ResolveX says so instead of guessing.", "/security"],
];

function PainRow({ pain, fix, href, index }: { pain: string; fix: string; href: string; index: number }) {
  const ref = useRef<HTMLLIElement>(null);
  const seen = useInView(ref, { margin: "-35% 0px -35% 0px", once: true });
  return (
    <li ref={ref} className="grid gap-4 border-b border-line py-8 md:grid-cols-[60px_1.1fr_1fr] md:gap-8">
      <span className="mono pt-2 text-[12px] text-muted">{String(index + 1).padStart(2, "0")}</span>
      <p className="serif text-[28px] leading-[1.15] tracking-[-0.02em] md:text-[34px]">
        <span
          className={cn("transition-[color,background-size] duration-[900ms] ease-[cubic-bezier(0.65,0,0.35,1)] [box-decoration-break:clone]", seen ? "text-faint" : "text-ink")}
          style={{
            backgroundImage: "linear-gradient(var(--color-signal), var(--color-signal))",
            backgroundRepeat: "no-repeat",
            backgroundPosition: "0 62%",
            backgroundSize: seen ? "100% 2px" : "0% 2px",
            transitionDelay: "250ms",
          }}
        >
          {pain}
        </span>
      </p>
      <motion.div initial={{ opacity: 0, x: 16 }} animate={seen ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.7, delay: 0.7, ease: [0.16, 1, 0.3, 1] }} className="md:pt-2">
        <p className="text-[16px] leading-relaxed text-ink-2">{fix}</p>
        <Link href={href} className="mt-2 inline-flex items-center gap-1 text-[13px] text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
          How it works <ArrowUpRight className="size-3.5" />
        </Link>
      </motion.div>
    </li>
  );
}

export function RealPain() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-28 md:px-8">
        <p className="label">The real problem</p>
        <h2 className="display mt-4 max-w-5xl text-[44px] md:text-[80px]">
          <SetType text="The parts of work nobody should still do by hand." italic={["by", "hand."]} />
        </h2>
        <ul className="mt-14 border-t border-ink">
          {PAINS.map(([pain, fix, href], i) => (
            <PainRow key={pain} pain={pain} fix={fix} href={href} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Meetings                                                            */
/* ------------------------------------------------------------------ */

export function MeetingDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-25%" });
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const ids = [0, 1, 2, 3, 4, 5].map((s) => window.setTimeout(() => setStep(s), s === 0 ? 0 : s * 1300));
    const loop = window.setInterval(() => {
      [0, 1, 2, 3, 4, 5].forEach((s) => window.setTimeout(() => setStep(s), s === 0 ? 0 : s * 1300));
    }, 11000);
    return () => {
      ids.forEach(clearTimeout);
      window.clearInterval(loop);
    };
  }, [inView]);
  return (
    <div ref={ref} className="relative h-[520px] overflow-hidden rounded-[22px] border border-night-line bg-night">
      {/* menu bar */}
      <div className="flex h-8 items-center justify-between border-b border-night-line px-4 text-[11px] text-[#9aa7bd]">
        <span className="font-medium text-paper">zoom.us</span>
        <span className="flex items-center gap-3">
          <LogoMark mono className={cn("size-4", step >= 2 ? "text-signal" : "text-paper")} />
          <span className="mono">Tue 10:02</span>
        </span>
      </div>
      {/* call grid */}
      <div className="grid h-[calc(100%-2rem)] grid-cols-2 gap-2 p-3">
        {["Dana Ruiz", "You", "Arjun Mehta", "Priya"].map((name, i) => (
          <div key={name} className="relative flex items-end rounded-xl bg-night-2 p-3">
            <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-night-line text-[17px] text-paper">
              {name.split(" ").map((w) => w[0]).join("")}
            </span>
            <span className="text-[11px] text-[#9aa7bd]">{name}</span>
            {i === 0 && step >= 2 && <Waveform active bars={10} className="absolute right-3 bottom-3 h-4 w-10 text-paper" />}
          </div>
        ))}
      </div>
      <AnimatePresence>
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ type: "spring", stiffness: 260, damping: 26 }} className="absolute top-11 right-3 w-[290px] rounded-2xl border border-line bg-paper p-3.5 text-ink shadow-2xl">
            <p className="flex items-center gap-2 text-[12.5px] font-medium"><Bell className="size-3.5" /> Zoom call detected</p>
            <p className="mt-1 text-[12px] text-ink-2">Record it with ResolveX? You&apos;ll confirm everyone knows first.</p>
            <div className="mt-2.5 flex gap-1.5">
              <span className="rounded-full bg-ink px-3 py-1 text-[11.5px] text-paper">Record</span>
              <span className="rounded-full border border-line px-3 py-1 text-[11.5px]">Not now</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {step >= 2 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-paper px-3.5 py-2 text-[12px] text-ink shadow-2xl">
            <span className="live-dot" /> Recording · you + meeting audio · no bot
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {step >= 3 && (
          <motion.div initial={{ opacity: 0, y: -10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 28 }} className="absolute top-11 right-3 w-[310px] rounded-2xl border border-line bg-paper p-4 text-ink shadow-2xl">
            <p className="label">Live help · transcript so far</p>
            <p className="mt-2 rounded-lg bg-ink px-2.5 py-1.5 text-[12.5px] text-paper">What should I say?</p>
            {step >= 4 && (
              <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2.5 space-y-1.5 text-[12.5px] leading-snug text-ink-2">
                <li>· “Friday works if design can freeze screens Wednesday — can we confirm that now?”</li>
                <li>· “Who on your side owns the press list?”</li>
              </motion.ul>
            )}
            {step >= 5 && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mono mt-2.5 text-[10.5px] text-muted">
                Grounded in the last 6 minutes of the call
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Meetings() {
  return (
    <section className="border-t border-line bg-paper-2/50">
      <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-28 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div>
          <p className="label">Meetings</p>
          <h2 className="display mt-4 text-[44px] md:text-[72px]">
            <SetType text="Works with every call. No bot in the room." italic={["No", "bot"]} />
          </h2>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-2">
              ResolveX records from your Mac — your voice and the meeting audio on separate channels, so “You” and “Others” are never guessed. It notices when a call starts and offers to record. During the call, ask for help; after it, the notes, decisions and follow-ups are waiting.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              {[["zoom", "Zoom"], ["googlemeet", "Google Meet"], ["microsoft_teams", "Microsoft Teams"], ["webex", "Webex"]].map(([slug, name]) => (
                <span key={slug} className="flex items-center gap-2 text-[15px] font-medium">
                  <Image src={`/logos/${slug}.svg`} alt="" width={28} height={28} /> {name}
                </span>
              ))}
            </div>
            <ul className="mt-8 space-y-2.5 border-t border-line pt-5 text-[14.5px] text-ink-2">
              <li className="flex gap-3"><span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-signal" />Already recorded in Zoom or Meet? Import the cloud transcript in a click.</li>
              <li className="flex gap-3"><span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-signal" />Saved every 45 seconds — a dropped connection never loses the meeting.</li>
              <li className="flex gap-3"><span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-signal" />Recording always asks you to confirm participants were told.</li>
            </ul>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <MeetingDemo />
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* MCP                                                                 */
/* ------------------------------------------------------------------ */

export function YourAI() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20%" });
  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-28 md:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div ref={ref} className="relative order-2 h-[420px] lg:order-1">
          {[["claude", "Claude", -150, -90], ["cursor", "Cursor", 150, -110], ["openai", "ChatGPT", -170, 90], ["googledocs", "Your tools", 160, 100]].map(([slug, name, x, y], i) => (
            <motion.div
              key={slug as string}
              className="absolute top-1/2 left-1/2 flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2.5 text-[14px] shadow-sm"
              initial={{ x: "-50%", y: "-50%", opacity: 0 }}
              animate={inView ? { x: `calc(-50% + ${x}px)`, y: `calc(-50% + ${y}px)`, opacity: 1 } : {}}
              transition={{ duration: 1, delay: 0.2 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
            >
              <Image src={`/logos/${slug}.svg`} alt="" width={20} height={20} /> {name}
            </motion.div>
          ))}
          <svg className="absolute top-1/2 left-1/2 h-[420px] w-[500px] -translate-x-1/2 -translate-y-1/2" viewBox="-250 -210 500 420" aria-hidden="true">
            {[[-150, -90], [150, -110], [-170, 90], [160, 100]].map(([x, y], i) => (
              <motion.line key={i} x1={0} y1={0} x2={x} y2={y} stroke="var(--color-line)" strokeWidth="1.5" strokeDasharray="4 6" initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ delay: 0.8 + i * 0.1 }} />
            ))}
          </svg>
          <motion.div className="absolute top-1/2 left-1/2 grid size-32 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[28px] bg-ink text-paper shadow-[0_30px_60px_-20px_rgba(11,18,32,0.6)]" initial={{ scale: 0.8, opacity: 0 }} animate={inView ? { scale: 1, opacity: 1 } : {}} transition={{ type: "spring", stiffness: 200, damping: 20 }}>
            <LogoMark className="size-16" />
            <span className="mono absolute bottom-3 text-[10px] text-[#9aa7bd]">MCP</span>
          </motion.div>
        </div>
        <div className="order-1 lg:order-2">
          <p className="label">Bring your own AI</p>
          <h2 className="display mt-4 text-[44px] md:text-[72px]">
            <SetType text="Your memory, inside the AI you already use." italic={["inside"]} />
          </h2>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-2">
              Connect Claude Code, Claude Desktop, Cursor or any MCP-compatible assistant with a personal token. It can search your meetings and notes, list your commitments and add tasks or reminders — and say “fix the bug the way we decided in Tuesday&apos;s review” finally makes sense to it.
            </p>
            <pre className="code mt-6 overflow-x-auto rounded-xl bg-night p-4 text-[12px] leading-relaxed text-paper">claude mcp add --transport http resolvex \{"\n"}  https://www.getresolvex.com/api/mcp \{"\n"}  --header &quot;Authorization: Bearer rxd_…&quot;</pre>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* One app instead of four                                             */
/* ------------------------------------------------------------------ */

const STACK: [string, string, string][] = [
  ["Voice dictation", "the Wispr Flow / Superwhisper job", "/compare/wispr-flow"],
  ["Meeting memory", "the Otter / Granola / TwinMind job", "/compare/granola"],
  ["In-the-moment help", "the Cluely job — transparently", "/compare/cluely"],
  ["Smart Paste", "the CopyPasta job", "/compare/copypasta"],
  ["Follow-through", "the job nobody did — until now", "/features/follow-ups"],
];

export function OneApp() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-28 md:px-8">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="label">One app instead of four</p>
            <h2 className="display mt-4 max-w-3xl text-[44px] md:text-[72px]">
              <SetType text="Everything shares one memory." italic={["one", "memory."]} />
            </h2>
          </div>
          <p className="max-w-md text-[16px] leading-relaxed text-ink-2">
            Separate tools don&apos;t talk to each other. In ResolveX, the meeting you recorded is the context for the reply you dictate, the answer you ask for and the follow-up you approve.
          </p>
        </div>
        <ul className="mt-12 border-t border-ink">
          {STACK.map(([job, replaces, href], i) => (
            <Reveal key={job} delay={i * 0.06}>
              <li className="border-b border-line">
                <Link href={href} className="group grid items-baseline gap-2 py-6 md:grid-cols-[1fr_1fr_40px]">
                  <span className="text-[26px] font-semibold tracking-[-0.03em] transition-transform duration-500 group-hover:translate-x-2 md:text-[34px]">{job}</span>
                  <span className="serif text-[19px] text-muted italic">{replaces}</span>
                  <ArrowUpRight className="hidden size-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 md:block" />
                </Link>
              </li>
            </Reveal>
          ))}
        </ul>
        <Link href="/compare" className="mt-8 inline-flex items-center gap-1.5 text-[15px] underline decoration-line underline-offset-4 hover:decoration-ink">
          Honest side-by-side comparisons <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Roles                                                               */
/* ------------------------------------------------------------------ */

export function Roles({ roles }: { roles: { slug: string; name: string; description: string }[] }) {
  return (
    <section className="border-t border-line bg-night text-paper">
      <div className="mx-auto max-w-[1240px] px-5 py-28 md:px-8">
        <p className="label !text-[#8592ab]">Built for people who live in conversations</p>
        <h2 className="display mt-4 max-w-4xl text-[44px] md:text-[72px]">
          <SetType text="Made for how you actually work." italic={["actually"]} />
        </h2>
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-night-line bg-night-line md:grid-cols-2 lg:grid-cols-3">
          {roles.map((role, i) => (
            <Reveal key={role.slug} delay={i * 0.05} className="bg-night">
              <Link href={`/for/${role.slug}`} className="group flex h-full flex-col justify-between p-8 transition-colors hover:bg-night-2">
                <p className="text-[24px] font-semibold tracking-[-0.03em]">{role.name}</p>
                <p className="mt-6 text-[14.5px] leading-relaxed text-[#9aa7bd]">{role.description}</p>
                <span className="mt-6 inline-flex items-center gap-1 text-[13px] text-paper">
                  See how <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
