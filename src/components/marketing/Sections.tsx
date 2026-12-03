import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Hand, Lock, Minus, ShieldCheck, Tag } from "lucide-react";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { FaqPanes } from "@/components/marketing/FaqList";
import { PricingPlans, StackValue } from "@/components/marketing/PricingPlans";
import { integrationCatalog } from "@/lib/integrations/catalog";
import { plans } from "@/lib/plans";
import { faqs } from "@/lib/marketing";

export function SectionHead({ eyebrow, title, italic = [], body, className = "" }: { eyebrow: string; title: string; italic?: string[]; body?: string; className?: string }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <p className="label">{eyebrow}</p>
      <h2 className="display mt-4 text-[40px] md:text-[64px]">
        <SetType text={title} italic={italic} />
      </h2>
      {body && (
        <Reveal delay={0.2}>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-ink-2 md:text-[18px]">{body}</p>
        </Reveal>
      )}
    </div>
  );
}

const LOCAL = [
  ["Filler words, spoken punctuation, “scratch that”", "device"],
  ["Your personal vocabulary and spellings", "device"],
  ["Dates and times, in your time zone", "device"],
  ["Smart Paste: tables, lists, JSON, case", "device"],
  ["Speech recognition (on-device Whisper, optional)", "device"],
  ["Speech recognition (fast cloud mode)", "cloud"],
  ["Polished & professional rewriting", "cloud"],
  ["Meeting summaries, decisions, action items", "cloud"],
  ["Answers from your memory, with sources", "cloud"],
  ["Approved actions in Gmail, Calendar, Slack", "cloud"],
] as const;

export function LocalFirst() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-28 md:px-8 lg:grid-cols-[1fr_1.1fr]">
        <SectionHead
          eyebrow="Local first, cloud when it counts"
          title="It does as much as it can on your machine."
          italic={["your", "machine."]}
          body="Most of what makes dictation feel instant is plain text work — so it runs locally, costs nothing, and never leaves your Mac. The cloud is used only where a model genuinely does better, and we tell you which is which."
        />
        <Reveal delay={0.15}>
          <ul className="border-t border-ink">
            {LOCAL.map(([label, where]) => (
              <li key={label} className="flex items-center justify-between gap-6 border-b border-line py-3.5">
                <span className="text-[15px]">{label}</span>
                <span className={`mono shrink-0 rounded-full px-2.5 py-1 text-[11px] ${where === "device" ? "bg-ink text-paper" : "border border-line text-ink-2"}`}>
                  {where === "device" ? "on device" : "cloud"}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[13px] leading-relaxed text-muted">
            Weak or older computer? On-device speech recognition is optional — ResolveX picks cloud recognition automatically when your machine would be slow.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function IntegrationsShowcase() {
  const available = integrationCatalog.filter((a) => a.status === "available");
  const soon = integrationCatalog.filter((a) => a.status !== "available");
  return (
    <section className="bg-stone">
      <div className="mx-auto max-w-[1240px] px-5 py-28 md:px-8">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <SectionHead
            eyebrow="Your apps, your accounts"
            title="Works through the tools you already use."
            italic={["already", "use."]}
            body="Connect your own accounts in a couple of clicks. ResolveX asks for the narrowest access each action needs, acts only after you approve, and you can disconnect at any time."
          />
          <Link href="/integrations" className="inline-flex items-center gap-1.5 self-start text-[15px] underline decoration-line underline-offset-4 hover:decoration-ink lg:self-end">
            All integrations <ArrowUpRight className="size-4" />
          </Link>
        </div>
        {/* Phones: one moving row instead of a long list */}
        <div className="-mx-5 mt-12 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] sm:hidden" aria-label="Integrations">
          <div className="flex w-max gap-3 pr-3 [animation:rx-marquee_38s_linear_infinite] active:[animation-play-state:paused]">
            {[...available, ...available].map((app, i) => (
              <div key={`${app.slug}-${i}`} aria-hidden={i >= available.length} className="flex w-[240px] shrink-0 items-start gap-3 rounded-2xl border border-line bg-card p-4">
                <Image src={app.logo} alt={i < available.length ? `${app.name} logo` : ""} width={30} height={30} className="shrink-0" />
                <div className="min-w-0">
                  <p className="font-medium">{app.name}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-muted">{app.actions[0]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <Link href="/#mcp" className="mt-3 flex items-start gap-4 rounded-2xl border border-ink bg-ink p-5 text-paper sm:hidden">
          <span className="flex shrink-0 -space-x-2">
            <Image src="/logos/claude.svg" alt="" width={30} height={30} className="rounded-full bg-paper p-0.5" />
            <Image src="/logos/cursor.svg" alt="" width={30} height={30} className="rounded-full bg-paper p-0.5" />
          </span>
          <div>
            <p className="font-medium">Your AI, via MCP</p>
            <p className="mt-1 text-[13.5px] leading-snug text-[#9aa7bd]">Claude and Cursor can search your memory</p>
          </div>
        </Link>
        <div className="mt-14 hidden gap-3 sm:grid sm:grid-cols-2 lg:grid-cols-4">
          {available.map((app, i) => (
            <Reveal key={app.slug} delay={i * 0.05}>
              <div className="group flex h-full items-start gap-4 rounded-2xl border border-line bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-ink">
                <Image src={app.logo} alt={`${app.name} logo`} width={34} height={34} className="shrink-0 transition-transform duration-500 group-hover:scale-110" />
                <div>
                  <p className="font-medium">{app.name}</p>
                  <p className="mt-1 text-[13.5px] leading-snug text-muted">{app.actions[0]}</p>
                </div>
              </div>
            </Reveal>
          ))}
          <Reveal delay={available.length * 0.05}>
            <Link href="/#mcp" className="group flex h-full items-start gap-4 rounded-2xl border border-ink bg-ink p-5 text-paper transition-transform duration-300 hover:-translate-y-1">
              <span className="flex shrink-0 -space-x-2">
                <Image src="/logos/claude.svg" alt="" width={30} height={30} className="rounded-full bg-paper p-0.5" />
                <Image src="/logos/cursor.svg" alt="" width={30} height={30} className="rounded-full bg-paper p-0.5" />
              </span>
              <div>
                <p className="font-medium">Your AI, via MCP</p>
                <p className="mt-1 text-[13.5px] leading-snug text-[#9aa7bd]">Claude and Cursor can search your memory</p>
              </div>
            </Link>
          </Reveal>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <span className="label">Next up</span>
          {soon.map((app) => (
            <span key={app.slug} className="inline-flex items-center gap-2 text-[14px] text-muted">
              <Image src={app.logo} alt="" width={18} height={18} className="opacity-70 grayscale" />
              {app.name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PricingTable({ compact = false }: { compact?: boolean }) {
  const rows: [string, string, string][] = [
    ["On-device transcription", "Unlimited", "Unlimited"],
    ["Cloud voice (dictation & meetings)", "60 min / month", "600 min / month"],
    ["AI requests (rewrites, answers, summaries)", "150 / month", "3,000 / month"],
    ["Screen-context questions", "25 / month", "600 / month"],
    ["Approved actions (email, calendar, Slack…)", "25 / month", "1,000 / month"],
    ["Searchable memory & meeting history", "✓", "✓"],
    ["Smart Paste local transforms", "Unlimited", "Unlimited"],
    ["Priority processing", "—", "✓"],
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {(["free", "pro"] as const).map((id) => {
        const plan = plans[id];
        const pro = id === "pro";
        return (
          <Reveal key={id} delay={pro ? 0.1 : 0}>
            <div className={`flex h-full flex-col rounded-[22px] border p-7 md:p-9 ${pro ? "border-ink bg-ink text-paper" : "border-line bg-card"}`}>
              <div className="flex items-baseline justify-between">
                <p className="text-[20px] font-medium">{plan.name}</p>
                {pro && <span className="mono rounded-full bg-signal px-2.5 py-1 text-[11px] text-white">All capabilities</span>}
              </div>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="display text-[72px]">${plan.priceUsd}</span>
                <span className={pro ? "text-[#9aa7bd]" : "text-muted"}>{pro ? "per month" : "forever"}</span>
              </p>
              <p className={`mt-2 text-[15px] ${pro ? "text-[#d5ddeb]" : "text-ink-2"}`}>{plan.tagline}</p>
              {!compact && (
                <ul className={`mt-8 border-t ${pro ? "border-night-line" : "border-line"}`}>
                  {rows.map(([label, free, paid]) => {
                    const value = pro ? paid : free;
                    return (
                      <li key={label} className={`flex items-center justify-between gap-4 border-b py-3 text-[14px] ${pro ? "border-night-line" : "border-line-2"}`}>
                        <span className={pro ? "text-[#d5ddeb]" : "text-ink-2"}>{label}</span>
                        <span className="mono shrink-0 text-[12.5px]">
                          {value === "✓" ? <Check className="size-4" /> : value === "—" ? <Minus className="size-4 opacity-40" /> : value}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="mt-auto pt-8">
                <Link
                  href={pro ? "/signup?plan=pro" : "/signup"}
                  className={`block rounded-full py-3.5 text-center text-[15px] font-medium transition-transform hover:-translate-y-0.5 ${pro ? "bg-paper text-ink" : "bg-ink text-paper"}`}
                >
                  {pro ? "Start free, upgrade in the app" : "Start free — no card"}
                </Link>
                <p className={`mt-3 text-center text-[12px] ${pro ? "text-[#8592ab]" : "text-muted"}`}>{pro ? "Cancel any time from Billing. Usage resets each billing period." : "No payment details needed."}</p>
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

export function Pricing() {
  return (
    <section id="pricing" className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-28 md:px-8">
        <SectionHead eyebrow="Pricing" title="Free to start. One plan when you’re ready." italic={["ready."]} body="Pro includes every capability: $15 a month billed yearly, or $19 month to month. Founding Lifetime is a single one-time payment, only for the first 500 members." />
        <div className="mt-14">
          <PricingPlans compact />
        </div>
        <div className="mt-8">
          <StackValue />
        </div>
      </div>
    </section>
  );
}

const PROMISES = [
  { icon: Hand, title: "Nothing runs in the background.", body: "Recording and screen capture start only when you press a key or a button. Meeting detection just offers." },
  { icon: ShieldCheck, title: "You approve what leaves.", body: "Emails, invites and messages go out only after you approve that exact step." },
  { icon: Tag, title: "Guesses stay labelled.", body: "Inferred tasks stay “suggested” until you confirm. Every answer links to its source." },
  { icon: Lock, title: "Your data stays yours.", body: "Isolated per workspace, encrypted, exportable, deletable. Audio is kept only if you choose." },
];

export function Trust() {
  return (
    <section className="surface-night relative overflow-hidden text-paper">
            <div className="relative mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="label !text-[#9aa7bd]">Built to be trusted</p>
            <h2 className="display mt-4 max-w-3xl text-[40px] md:text-[60px]">
              <SetType text="A coworker, not a surveillance tool." italic={["coworker,"]} />
            </h2>
          </div>
          <Link href="/security" className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/20 px-4 py-2 text-[14.5px] transition-colors hover:bg-white/10 md:self-end">
            How we handle your data <ArrowUpRight className="size-4" />
          </Link>
        </div>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 0.07} className="card-dark group rounded-[22px] p-6 transition-transform duration-500 hover:-translate-y-1">
              <span className="grid size-10 place-items-center rounded-xl bg-forest text-[#8cc8ff] transition-colors group-hover:bg-signal group-hover:text-white">
                <Icon className="size-[18px]" />
              </span>
              <p className="mt-5 text-[18px] leading-snug font-semibold tracking-[-0.02em]">{title}</p>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#9aa7bd]">{body}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-[#d5ddeb]">
          {["Encrypted in transit and at rest", "We never train AI on your content", "Full export, one-click delete", "Private overlay for screen shares"].map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5"><Check className="size-3.5" />{t}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="bg-stone">
      <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
        <SectionHead eyebrow="Questions" title="Straight answers." italic={["answers."]} className="mx-auto text-center" />
        <div className="mt-12">
          <FaqPanes items={faqs} />
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 pt-28 text-center md:px-8">
        <h2 className="display mx-auto max-w-5xl text-[52px] md:text-[104px]">
          <SetType text="Talk. Lean back. It's handled." italic={["handled."]} />
        </h2>
        <Reveal delay={0.3}>
          <p className="mx-auto mt-6 max-w-lg text-[17px] text-ink-2">Free to start. No card. Set up in about two minutes.</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/signup" className="rounded-full bg-signal px-7 py-4 text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5">
              Start free
            </Link>
            <Link href="/download" className="rounded-full border border-ink px-7 py-4 text-[16px] font-medium transition-colors hover:bg-ink hover:text-paper">
              Download for Mac
            </Link>
          </div>
          <p className="mt-4 text-[13px] text-muted">Mac · Windows · iPhone · Android · Web</p>
        </Reveal>
      </div>
      <Reveal delay={0.15} className="relative mt-6 w-full">
        <Image
          src="/illustrations/calm-desk.jpg"
          alt="Hand-drawn sketch of a person leaning back at their desk while an email, a calendar page and a checked to-do list float away, handled."
          width={1280}
          height={720}
          sizes="100vw"
          className="block h-[clamp(260px,38vw,560px)] w-full object-cover object-[50%_60%] mix-blend-multiply [mask-image:linear-gradient(to_bottom,transparent_0%,black_14%,black_86%,transparent_100%)]"
        />
      </Reveal>
    </section>
  );
}
