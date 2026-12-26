"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useSpring } from "motion/react";
import { Check, Infinity as InfinityIcon } from "lucide-react";
import { plans, PRICING } from "@/lib/plans";
import { cn } from "@/lib/utils";

const ALLOWANCES: [string, string, string, string][] = [
  ["On-device transcription & Smart Paste", "Unlimited", "Unlimited", "Unlimited"],
  ["Cloud voice (dictation & meetings)", "60 min / mo", "600 min / mo", "300 min / mo"],
  ["AI requests (rewrites, answers, summaries)", "150 / mo", "3,000 / mo", "1,500 / mo"],
  ["Live meeting help & screen questions", "25 / mo", "600 / mo", "300 / mo"],
  ["Approved actions (email, calendar, Slack…)", "25 / mo", "1,000 / mo", "500 / mo"],
  ["Inbox Closer: replies found every day, drafts on tap", "—", "✓", "✓"],
  ["Inbox Closer: sorting, labels and bulk unsubscribe", "—", "✓", "✓"],
  ["Booked: your booking page", "✓", "✓", "✓"],
  ["Linked: Claude & Cursor (MCP)", "✓", "✓", "✓"],
  ["Linked: webhooks for Zapier, Make, n8n", "—", "✓", "✓"],
  ["Memory, meetings, iPhone & web", "✓", "✓", "✓"],
];

export function PricingPlans({ compact = false }: { compact?: boolean }) {
  const [yearly, setYearly] = useState(true);
  const [seats, setSeats] = useState<{ remaining: number | null; cap: number } | null>(null);
  useEffect(() => {
    fetch("/api/billing/lifetime")
      .then((r) => r.json())
      .then((d) => setSeats({ remaining: d.remaining, cap: d.cap }))
      .catch(() => setSeats(null));
  }, []);
  const proPrice = yearly ? PRICING.proYearly / 12 : PRICING.proMonthly;

  return (
    <div>
      <div className="flex justify-center">
        <div className="inline-flex rounded-full border border-line bg-card p-1" role="tablist" aria-label="Billing period">
          {[false, true].map((v) => (
            <button key={String(v)} role="tab" aria-selected={yearly === v} onClick={() => setYearly(v)} className={cn("relative rounded-full px-5 py-2 text-[14px] font-medium transition-colors", yearly === v ? "text-paper" : "text-muted hover:text-ink")}>
              {yearly === v && <motion.span layoutId="billing-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 450, damping: 36 }} />}
              <span className="relative">{v ? "Yearly · save 21%" : "Monthly"}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        <Card>
          <p className="text-[20px] font-medium">Free</p>
          <Price value="$0" note="forever" />
          <p className="mt-2 text-[15px] text-ink-2">{plans.free.tagline}</p>
          <Features items={plans.free.features.slice(0, 5)} />
          <Link href="/signup" className="mt-auto block rounded-full border border-ink py-3.5 text-center text-[15px] font-medium transition-colors hover:bg-ink hover:text-paper">Start free — no card</Link>
        </Card>

        <Card dark highlight>
          <div className="flex items-center justify-between">
            <p className="text-[20px] font-medium">Pro</p>
            <span className="rounded-full bg-signal px-2.5 py-1 text-[12px] font-medium text-white">Everything included</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={String(yearly)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
              <Price value={`$${Number.isInteger(proPrice) ? proPrice : proPrice.toFixed(0)}`} note="per month" dark />
              <p className="text-[13.5px] text-[#9aa7bd]">{yearly ? `Billed $${PRICING.proYearly} yearly` : "Billed monthly · cancel any time"}</p>
            </motion.div>
          </AnimatePresence>
          <p className="mt-3 text-[15px] text-[#d5ddeb]">{plans.pro.tagline}</p>
          <p className="mt-3 rounded-xl bg-night-2 px-3 py-2 text-[13px] text-[#d5ddeb]">Every month: 600 cloud voice minutes · 3,000 AI requests · 1,000 actions</p>
          <Features items={plans.pro.features.slice(0, 6)} dark />
          <Link href={`/signup?plan=${yearly ? "pro_yearly" : "pro_monthly"}`} className="mt-auto block rounded-full bg-paper py-3.5 text-center text-[15px] font-medium text-ink transition-transform hover:-translate-y-0.5">Start free, upgrade in the app</Link>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-[20px] font-medium">Founding Lifetime <InfinityIcon className="size-5 text-signal" /></p>
          </div>
          <Price value={`$${PRICING.lifetime}`} note="one-time" />
          <p className="text-[13.5px] text-muted">Pay once, not a subscription</p>
          <p className="mt-2 inline-flex w-fit rounded-full bg-signal/10 px-2.5 py-1 text-[12.5px] font-medium text-signal">Founding price ends {PRICING.lifetimeEnds}</p>
          <p className="mt-2 text-[15px] text-ink-2">{plans.lifetime.tagline}</p>
          {seats?.remaining != null && (
            <div className="mt-4">
              <div className="flex justify-between text-[13px]"><span className="text-muted">Founding seats left</span><span className="font-medium tabular-nums">{seats.remaining} of {seats.cap}</span></div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-2">
                <motion.div className="h-full rounded-full bg-signal" initial={{ width: 0 }} whileInView={{ width: `${(seats.remaining / seats.cap) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
              </div>
            </div>
          )}
          <Features items={plans.lifetime.features.slice(0, 5)} />
          <Link href="/signup?plan=lifetime" className="mt-auto block rounded-full border border-ink py-3.5 text-center text-[15px] font-medium transition-colors hover:bg-ink hover:text-paper">Claim a founding seat</Link>
        </Card>
      </div>

      {!compact && (
        <div className="mt-6 overflow-x-auto rounded-[22px] border border-line bg-card">
          <table className="w-full min-w-[640px] text-[14px]">
            <thead>
              <tr className="border-b border-line text-left">
                <th className="px-5 py-3.5 font-medium text-muted">Monthly allowance</th>
                <th className="px-5 py-3.5 font-medium">Free</th>
                <th className="px-5 py-3.5 font-medium">Pro</th>
                <th className="px-5 py-3.5 font-medium">Lifetime</th>
              </tr>
            </thead>
            <tbody>
              {ALLOWANCES.map(([label, ...cells]) => (
                <tr key={label} className="border-b border-line-2 last:border-0">
                  <td className="px-5 py-3 text-ink-2">{label}</td>
                  {cells.map((c, i) => (
                    <td key={i} className="px-5 py-3 tabular-nums">{c === "✓" ? <Check className="size-4 text-moss" /> : c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {compact && (
        <p className="mt-6 text-center text-[14px]"><a href="/pricing" className="underline decoration-line underline-offset-4 hover:decoration-ink">Compare every allowance, plan by plan</a></p>
      )}
      <p className="mt-4 text-center text-[13px] text-muted">Allowances reset monthly. When one runs out, cloud features pause until the reset — never a surprise bill. Lifetime has fair-use monthly allowances because AI costs us every month.</p>
    </div>
  );
}

function Card({ children, dark, highlight }: { children: React.ReactNode; dark?: boolean; highlight?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={cn("flex min-h-[540px] flex-col rounded-[24px] border p-7", dark ? "surface-night border-ink text-paper" : "card-lift", highlight && "lg:-translate-y-3 lg:shadow-[0_40px_80px_-40px_rgba(11,18,32,0.6)]")}
    >
      {children}
    </motion.div>
  );
}

function Price({ value, note, dark }: { value: string; note: string; dark?: boolean }) {
  return (
    <p className="mt-6 flex items-baseline gap-2">
      <span className="display text-[64px] tabular-nums">{value}</span>
      <span className={dark ? "text-[#9aa7bd]" : "text-muted"}>{note}</span>
    </p>
  );
}

function Features({ items, dark }: { items: string[]; dark?: boolean }) {
  return (
    <ul className={cn("my-7 space-y-2.5 text-[14.5px]", dark ? "text-[#e6ecf5]" : "text-ink-2")}>
      {items.map((f) => (
        <li key={f} className="flex gap-2.5"><Check className={cn("mt-0.5 size-4 shrink-0", dark ? "text-signal" : "text-moss")} />{f}</li>
      ))}
    </ul>
  );
}

const STACK = [
  { id: "dictation", name: "AI dictation app", example: "e.g. Wispr Flow, Superwhisper", price: 15 },
  { id: "notes", name: "AI meeting notetaker", example: "e.g. Otter, Fireflies, Granola", price: 18 },
  { id: "inbox", name: "AI email follow-up assistant", example: "e.g. Superhuman, Inbox Zero", price: 25 },
  { id: "booking", name: "Scheduling / booking page", example: "e.g. Calendly, SavvyCal", price: 12 },
  { id: "live", name: "Live meeting / screen assistant", example: "e.g. Cluely", price: 20 },
  { id: "clipboard", name: "Smart clipboard & follow-up tools", example: "e.g. CopyPasta, reminder apps", price: 8 },
];

function useAnimatedNumber(value: number) {
  const spring = useSpring(value, { stiffness: 120, damping: 20 });
  const [shown, setShown] = useState(value);
  useEffect(() => spring.set(value), [spring, value]);
  useMotionValueEvent(spring, "change", (v) => setShown(Math.round(v)));
  return shown;
}

/** Interactive: tick the tools you'd otherwise pay for; see the yearly difference. */
export function StackValue() {
  const [on, setOn] = useState<Record<string, boolean>>({ dictation: true, notes: true, inbox: true, booking: false, live: false, clipboard: false });
  const monthly = STACK.reduce((sum, t) => sum + (on[t.id] ? t.price : 0), 0);
  const ours = PRICING.proYearly / 12;
  const yearlySaving = Math.max(0, (monthly - ours) * 12);
  const shownMonthly = useAnimatedNumber(monthly);
  const shownSaving = useAnimatedNumber(yearlySaving);
  return (
    <div className="card-lift grid gap-8 rounded-[28px] p-6 md:p-10 lg:grid-cols-[1.15fr_1fr] lg:items-stretch">
      <div>
        <p className="label">Savings calculator</p>
        <p className="mt-3 text-[28px] leading-tight font-semibold tracking-[-0.03em] md:text-[32px]">What would you pay for these separately?</p>
        <p className="mt-2 text-[15px] text-muted">Tick what you use or would buy. Prices are typical monthly list prices for each category.</p>
        <ul className="mt-6 space-y-2">
          {STACK.map((t) => {
            const active = !!on[t.id];
            return (
              <li key={t.id}>
                <button
                  onClick={() => setOn((o) => ({ ...o, [t.id]: !o[t.id] }))}
                  aria-pressed={active}
                  className={cn("flex w-full items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-all", active ? "border-ink bg-white shadow-[0_10px_30px_-20px_rgba(11,18,32,0.5)]" : "border-line hover:border-ink-2")}
                >
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-md border transition-colors", active ? "border-ink bg-ink text-paper" : "border-line bg-white")}>
                    {active && <Check className="size-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15.5px] font-medium">{t.name}</span>
                    <span className="block truncate text-[12.5px] text-muted">{t.example}</span>
                  </span>
                  <span className={cn("shrink-0 text-[15px] tabular-nums transition-colors", active ? "text-ink" : "text-faint")}>~${t.price}/mo</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-[12px] text-muted">Typical published prices, December 2026. Products vary; we&apos;re not claiming feature-for-feature parity with each tool.</p>
      </div>

      <div className="surface-night flex flex-col justify-between rounded-[22px] p-7 text-paper md:p-8">
        <div>
          <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-[13px] text-[#9aa7bd]">Separate tools</p>
              <p className="display mt-1 text-[44px] tabular-nums">${shownMonthly}<span className="text-[18px] text-[#9aa7bd]">/mo</span></p>
            </div>
            <div className="text-right">
              <p className="text-[13px] text-[#9aa7bd]">ResolveX Pro</p>
              <p className="display mt-1 text-[44px] tabular-nums">${ours}<span className="text-[18px] text-[#9aa7bd]">/mo</span></p>
            </div>
          </div>
          <p className="mt-6 text-[13px] text-[#9aa7bd]">You&apos;d keep about</p>
          <p className="display mt-1 text-[64px] leading-none text-signal tabular-nums md:text-[76px]">${shownSaving}</p>
          <p className="mt-1 text-[15px] text-[#d5ddeb]">a year{monthly <= ours ? " — on these alone it's about even; the shared memory is the difference" : ""}</p>
        </div>
        <p className="mt-8 text-[14.5px] leading-relaxed text-[#d5ddeb]">
          And the part money can&apos;t buy separately: one memory. The call you recorded already knows the reply you owe, the draft already has your booking link, and your AI in Claude or Cursor can ask about all of it.
        </p>
      </div>
    </div>
  );
}
