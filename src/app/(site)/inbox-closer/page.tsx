import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check, Laptop, Mail, Mic, Minus, Smartphone } from "lucide-react";
import { InboxCloserIcon } from "@/components/brand/InboxCloserIcon";
import { FaqList } from "@/components/marketing/FaqList";
import { InboxCloserPlay } from "@/components/marketing/InboxCloserPlay";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { PRICING } from "@/lib/plans";
import { breadcrumbLd, faqLd, pageMetadata, siteUrl } from "@/lib/seo";
import { cn } from "@/lib/utils";

const DESCRIPTION = "Inbox Closer reads your Gmail or Outlook, finds the people still waiting on you, and drafts each reply in your voice. Nothing is sent until you tap Send. It sorts your inbox and leaves mailing lists too.";

export const metadata: Metadata = pageMetadata({
  title: "Inbox Closer: find every email you forgot to reply to | ResolveX",
  absoluteTitle: true,
  description: DESCRIPTION,
  path: "/inbox-closer",
  image: "/inbox-closer/og.jpg",
  keywords: ["find emails I forgot to reply to", "email follow up app", "AI email assistant Gmail", "AI email assistant Outlook", "Inbox Zero alternative", "Superhuman alternative", "unanswered email tracker", "AI reply drafts", "bulk unsubscribe Gmail", "sort Gmail inbox into labels"],
});

const START = "/signup?next=/app/inbox-closer";
const PRICE = `$${PRICING.proYearly / 12} a month, billed yearly`;

const FAQ = [
  { q: "Does it send emails by itself?", a: "Never. It finds the people waiting and drafts a reply when you ask. You read it, change anything you like, and tap Send. With Gmail you can also save it to your drafts." },
  { q: "What does it keep from my inbox?", a: "For each open loop: the subject, who it's with, and one short quote that explains why it was flagged. Message text is read to decide and to write the draft, then discarded. Disconnect any time and access stops." },
  { q: "Which email accounts work?", a: "Gmail, Google Workspace, Outlook.com and Microsoft 365. You sign in on Google's or Microsoft's own page." },
  { q: "Do I have to switch email apps?", a: "No. Keep using Gmail or Outlook. Inbox Closer sits beside it and shows you only what needs an answer." },
  { q: "Is Inbox Closer an Inbox Zero alternative?", a: "Yes. Both find the replies you owe, draft them, sort your inbox into labels and unsubscribe you from lists in bulk. Inbox Zero can also sort new mail by itself with rules you write, block cold email, and has its own email app. Inbox Closer works beside the Gmail or Outlook you already use, and comes with dictation, meeting notes with no bot in the call, and a searchable memory." },
  { q: "Is Inbox Closer free?", a: `No. It reads your mail and runs AI every day, so it comes with Pro ($${PRICING.proMonthly} a month, or $${PRICING.proYearly / 12} billed yearly) and Founding Lifetime. The free plan has dictation, meeting notes, memory and a booking page, so you can try the rest of ResolveX first.` },
  { q: "How do sorting and unsubscribing work?", a: "You tap once to see what would change. Then you choose which groups get a label, like Receipts or Newsletters, and which lists to leave. In Gmail you can also move sorted mail out of the inbox. Sorting can be undone, and nothing is ever deleted. Some lists let us unsubscribe you straight away. Many only accept it on their own site or by email, so we open the right page or ask before sending the request." },
  { q: "Will the reply sound like me?", a: "Drafts follow the tone and length of your own earlier messages in the thread. If something is missing, it leaves a clearly marked gap for you to fill in." },
];

const VERSUS: [string, string | boolean, string | boolean][] = [
  ["Finds replies you owe", true, true],
  ["Finds people who owe you a reply", true, true],
  ["Drafts replies in your voice", true, true],
  ["Meeting notes", "Yes, no bot joins the call", "Paid Plus plan, a bot joins the call"],
  ["Dictation in any app", true, "Not listed"],
  ["Bulk unsubscribe", true, true],
  ["Sorting and labels", "Yes, you approve each group", "Yes, by automatic rules"],
  ["Email app", "Keep Gmail or Outlook", "Keep yours, or use theirs"],
  ["Paid price, billed yearly", `$${PRICING.proYearly / 12} a month`, "From $20 a month"],
];

const READING = [
  { href: "/compare/inbox-zero", title: "ResolveX vs Inbox Zero", about: "What each is best at, and which one to pick." },
  { href: "/guides/find-emails-you-forgot-to-reply-to", title: "How to find emails you forgot to reply to", about: "Searches that work in Gmail and Outlook, with or without us." },
  { href: "/alternatives/inbox-zero", title: "The best Inbox Zero alternatives", about: "Superhuman, Fyxer, Shortwave and ResolveX compared." },
  { href: "/open-source", title: "Run it on your own server", about: "The code is open. Inbox Closer Community works with any IMAP mailbox." },
];

function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mb-3 text-[15px] font-semibold text-signal-ink", className)}>{children}</p>;
}
const H2 = "display text-[38px] leading-[1.04] text-balance md:text-[60px]";

function Card({ tag, title, body, children, wide, night }: { tag: string; title: string; body: ReactNode; children: ReactNode; wide?: boolean; night?: boolean }) {
  return (
    <Reveal className={cn("h-full", wide ? "md:col-span-3" : "md:col-span-2")}>
      <article className="flex h-full flex-col overflow-hidden rounded-[24px] bg-card shadow-[0_0_0_1px_var(--color-line)]">
        <div className={cn("relative grid h-[280px] place-items-center overflow-hidden bg-cover px-5 [image-rendering:pixelated]", night ? "bg-[#21397a] bg-[url(/inbox-closer/night.webp)]" : "bg-[#80b9f6] bg-[url(/inbox-closer/day.webp)]")} style={{ backgroundPosition: wide ? "20% 90%" : "35% 80%" }} aria-hidden="true">{children}</div>
        <div className="p-6 md:p-7">
          <Tag className="mb-2">{tag}</Tag>
          <h3 className="text-[23px] leading-tight font-semibold tracking-[-0.03em]">{title}</h3>
          <p className="mt-2 text-[16px] leading-relaxed text-ink-2">{body}</p>
        </div>
      </article>
    </Reveal>
  );
}
const PANEL = "w-full max-w-[430px] rounded-[18px] bg-white p-4 text-ink shadow-[0_0_0_1px_rgba(11,18,32,0.12),0_26px_44px_-24px_rgba(6,20,60,0.75)]";

export default function InboxCloserPage() {
  return (
    <>
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "Inbox Closer by ResolveX", applicationCategory: "BusinessApplication", applicationSubCategory: "AI email assistant", operatingSystem: "Web, macOS, Windows, iOS, Android", url: `${siteUrl}/inbox-closer`, image: `${siteUrl}/inbox-closer/icon.svg`, description: DESCRIPTION, offers: [{ "@type": "Offer", name: "Pro", price: String(PRICING.proMonthly), priceCurrency: "USD" }] },
          faqLd(FAQ),
          breadcrumbLd([["Features", "/features"], ["Inbox Closer", "/inbox-closer"]]),
        ]}
      />

      {/* Morning: the mailbox is overflowing. */}
      <section className="painted-day relative px-5 pt-14 pb-[330px] text-center text-ink [image-rendering:pixelated] md:pt-20 md:pb-[430px]">
        <InboxCloserIcon className="mx-auto size-[84px] md:size-[104px]" />
        <h1 className="display mx-auto mt-7 max-w-[1080px] text-[50px] leading-[0.98] text-balance sm:text-[76px] lg:text-[108px]"><SetType text="Find every reply you forgot." accent="you forgot." now /></h1>
        <p className="mx-auto mt-7 max-w-[620px] text-[19px] leading-relaxed font-medium text-balance md:text-[22px]">Inbox Closer spots who is still waiting on you in Gmail or Outlook, and writes the reply. You tap Send.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={START} className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-[17px] font-medium text-white transition-transform hover:-translate-y-0.5">Get Inbox Closer <ArrowRight className="size-4" /></Link>
          <Link href="#try" className="rounded-full bg-white px-7 py-4 text-[17px] font-medium transition-transform hover:-translate-y-0.5">Try the demo</Link>
        </div>
        <p className="mt-5 text-[15px] font-medium">{PRICE}, with everything in ResolveX Pro. Nothing is sent without you.</p>
      </section>

      <section id="try" className="scroll-mt-16 py-20 md:py-28">
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          <Tag>Try it here</Tag>
          <h2 className={H2}><SetType text="A messy inbox, closed." accent="closed." /></h2>
        </div>
        <div className="mt-4"><InboxCloserPlay /></div>
      </section>

      <section id="how" className="scroll-mt-16 bg-stone py-20 md:py-28">
        <div className="mx-auto max-w-[1240px] px-5 md:px-8">
          <Tag>What it catches</Tag>
          <h2 className={H2}><SetType text="The emails that cost you." accent="cost you." /></h2>
          <div className="mt-12 grid gap-4 md:grid-cols-6">
            <Card wide tag="Promises" title="The things you said you’d do" body="“I’ll send it Friday” becomes a deadline. If Friday passes, it goes to the top of your list.">
              <div className={PANEL}>
                <p className="text-[13px] text-muted">You, to Marco</p>
                <p className="mt-1 text-[18px] leading-snug">Great call today. <mark className="rounded-md bg-[#ffd98c] px-1 text-ink">I’ll send the deck over by Friday.</mark></p>
                <p className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 text-[15px] font-semibold">Marco is waiting for the deck <span className="shrink-0 rounded-full bg-brick px-2.5 py-1 text-[12px] font-medium text-white">Overdue</span></p>
              </div>
            </Card>
            <Card wide night tag="Gone quiet" title="The people who never got back to you" body="No answer after two days? You’ll see it, with a friendly nudge one tap away.">
              <div className={PANEL}>
                <p className="flex items-center justify-between text-[15px] font-semibold">Priya hasn’t answered <span className="rounded-full bg-ink px-2.5 py-1 text-[12px] font-medium text-white">5 days</span></p>
                <p className="mt-3 rounded-[14px] rounded-br-[4px] bg-signal p-3.5 text-[16px] leading-snug text-white">Hi Priya, just floating this back up. Does Tuesday still work?</p>
              </div>
            </Card>
            <Card tag="Calls" title="It knows what you said" body="Record a call with ResolveX and the reply can use the answer. No bot joins.">
              <div className="w-full max-w-[320px] space-y-2.5">
                <p className="flex gap-2.5 rounded-[16px] bg-ink p-3.5 text-[15px] leading-snug text-white"><Mic className="mt-0.5 size-4 shrink-0 text-[#ffb52e]" /> “Three seats, onboarding included.”</p>
                <p className="ml-6 flex gap-2.5 rounded-[16px] bg-white p-3.5 text-[15px] leading-snug shadow-[0_18px_30px_-20px_rgba(6,20,60,0.8)]"><Mail className="mt-0.5 size-4 shrink-0 text-signal" /> “Hi Dana, it’s three seats, with onboarding included.”</p>
              </div>
            </Card>
            <Card tag="Noise" title="It clears the rest" body="Sort receipts and newsletters into labels. Leave the lists you never read, many at a time.">
              <div className="w-full max-w-[300px] space-y-2">
                {["Weekly newsletter", "Your receipt", "40% off today"].map((t) => <p key={t} className="rounded-[13px] bg-[#e6eefa] px-4 py-2.5 text-[15px] text-ink-2 line-through">{t}</p>)}
                <p className="flex items-center justify-between rounded-[13px] bg-white px-4 py-3 text-[16px] font-semibold shadow-[0_18px_30px_-20px_rgba(6,20,60,0.8)]">Dana needs pricing <Check className="size-5 text-signal" strokeWidth={3} /></p>
              </div>
            </Card>
            <Card night tag="Control" title="You press Send" body="Edit any word first. Nothing leaves your account until you tap.">
              <div className="grid justify-items-center gap-4">
                <span className="rounded-full bg-signal px-9 py-4 text-[20px] font-medium text-white shadow-[0_0_0_7px_rgba(255,255,255,0.22)]">Send reply</span>
                <span className="rounded-full bg-white px-5 py-2.5 text-[15px] font-medium text-ink">Save to Gmail drafts</span>
              </div>
            </Card>
            <Card wide tag="Privacy" title="We keep one line, not your email" body="Just the subject, the person and the sentence that matters. The rest is read once, then discarded.">
              <div className={PANEL}>
                <div className="space-y-2.5">
                  <i className="block h-3 w-full rounded-full bg-line" /><i className="block h-3 w-4/5 rounded-full bg-line" />
                  <p className="py-1 text-[18px] leading-snug"><mark className="rounded-md bg-[#ffd98c] px-1 text-ink">Could you send the revised pricing?</mark></p>
                  <i className="block h-3 w-full rounded-full bg-line" /><i className="block h-3 w-3/5 rounded-full bg-line" />
                </div>
              </div>
            </Card>
            <Card wide night tag="Everywhere" title="Wherever you already are" body={<>On the web, your phone and your desktop. Or ask Claude and Cursor who you owe, through <Link href="/linked" className="underline underline-offset-4">Linked</Link>.</>}>
              <div className="flex flex-wrap justify-center gap-3">
                {["gmail", "outlook", "claude", "cursor"].map((l) => <span key={l} className="grid size-[76px] place-items-center rounded-[20px] bg-white"><Image src={`/logos/${l}.svg`} alt="" width={38} height={38} /></span>)}
                <span className="grid size-[76px] place-items-center rounded-[20px] bg-white text-ink"><Smartphone className="size-9" strokeWidth={1.6} /></span>
                <span className="grid size-[76px] place-items-center rounded-[20px] bg-white text-ink"><Laptop className="size-9" strokeWidth={1.6} /></span>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-[1000px] px-5 md:px-8">
          <Tag>Compared</Tag>
          <h2 className={H2}><SetType text="Inbox Closer or Inbox Zero?" accent="Inbox Closer" /></h2>
          <p className="mt-5 max-w-[640px] text-[18px] leading-relaxed text-ink-2">Both clean up your inbox. Only one also takes your meeting notes without a bot and types for you in every app, for less.</p>
          <div className="relative mt-10 overflow-hidden rounded-[22px] shadow-[0_0_0_1px_var(--color-line)]">
            <table className="w-full text-left text-[14px] sm:text-[16px]">
              <thead><tr className="border-b border-line"><th className="px-3 py-4 sm:px-5"><span className="sr-only">Feature</span></th><th className="px-3 py-4 sm:px-5 font-semibold"><span className="flex items-center gap-2"><InboxCloserIcon className="hidden size-7 sm:block" /> Inbox Closer</span></th><th className="px-3 py-4 sm:px-5 font-semibold">Inbox Zero</th></tr></thead>
              <tbody>
                {VERSUS.map(([label, ours, theirs]) => (
                  <tr key={label} className="border-b border-line-2 last:border-0"><th scope="row" className="px-3 py-3.5 sm:px-5 font-normal text-ink-2">{label}</th><Cell v={ours} /><Cell v={theirs} /></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[14px] text-muted">From Inbox Zero’s own website, checked December 2026. <Link href="/compare/inbox-zero" className="underline underline-offset-4">Read the full comparison</Link></p>
        </div>
      </section>

      <section className="surface-forest py-20 text-paper md:py-28">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 md:px-8 lg:grid-cols-2">
          <div>
            <Tag className="text-[#ffc65c]">Learn</Tag>
            <h2 className={cn(H2, "text-paper")}><SetType text="What is an open loop?" /></h2>
            <p className="mt-6 max-w-[500px] text-[18px] leading-relaxed text-forest-ink">An email conversation someone still expects something from: a question you haven’t answered, a promise you haven’t kept, or a message nobody replied to.</p>
            <p className="mt-4 max-w-[500px] text-[18px] leading-relaxed text-forest-ink">Unread counts don’t show them, because you’ve usually read the email already. Inbox Closer looks at what was asked and whether it was answered.</p>
          </div>
          <ul>
            {READING.map((r) => (
              <li key={r.href} className="border-b border-forest-line first:border-t">
                <Link href={r.href} className="group flex items-center justify-between gap-5 py-5"><span><b className="block text-[18px] font-semibold">{r.title}</b><span className="mt-0.5 block text-[15.5px] text-forest-ink">{r.about}</span></span><ArrowUpRight className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="price" className="scroll-mt-16 py-20 md:py-28">
        <div className="mx-auto max-w-[940px] px-5 md:px-8">
          <div className="text-center"><Tag>Price</Tag><h2 className={H2}><SetType text="One price. The whole app." accent="The whole app." /></h2></div>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            <Plan dark name="ResolveX Pro" price={`$${PRICING.proYearly / 12}`} per={`a month billed yearly, or $${PRICING.proMonthly} monthly`} items={["A scan every morning", "Drafts and nudges for every open loop", "Sorting, labels and bulk unsubscribe", "Plus dictation, meeting notes, memory and booking"]} href="/signup?next=/app/billing" cta="Get Pro" />
            <Plan name="Founding Lifetime" price={`$${PRICING.lifetime}`} per="once, not a subscription" items={["Inbox Closer, for life", "1,500 AI requests every month", "300 cloud voice minutes every month", "Everything else in Pro"]} href="/pricing" cta="See Lifetime" />
          </div>
        </div>
      </section>

      <section className="border-t border-line py-20 md:py-28">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 md:px-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div><h2 className={H2}><SetType text="Questions" /></h2><p className="mt-4 text-[17px] text-ink-2">Still unsure? <a href="mailto:hello@resolutex.com" className="underline underline-offset-4">Write to us</a>.</p></div>
          <FaqList items={FAQ} />
        </div>
      </section>

      {/* Evening: the flag is down. */}
      <section className="painted-night px-5 pt-24 pb-[320px] text-center text-white [image-rendering:pixelated] md:pt-32 md:pb-[380px]">
        <h2 className="display mx-auto max-w-[900px] text-[48px] leading-[1] text-balance md:text-[92px]"><SetType text="Close your inbox. Close your laptop." accent="Close your laptop." /></h2>
        <Link href={START} className="mt-10 inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-[17px] font-medium text-ink transition-transform hover:-translate-y-0.5">Get Inbox Closer <ArrowRight className="size-4" /></Link>
      </section>
    </>
  );
}

function Cell({ v }: { v: string | boolean }) {
  return <td className="px-3 py-3.5 sm:px-5">{v === true ? <><Check className="size-5 text-signal" strokeWidth={2.6} aria-hidden="true" /><span className="sr-only">Yes</span></> : v === false ? <><Minus className="size-5 text-faint" aria-hidden="true" /><span className="sr-only">No</span></> : v}</td>;
}

function Plan({ name, price, per, items, href, cta, dark }: { name: string; price: string; per: string; items: string[]; href: string; cta: string; dark?: boolean }) {
  return (
    <div className={cn("flex flex-col rounded-[26px] p-7 md:p-9", dark ? "bg-ink text-paper" : "shadow-[0_0_0_1px_var(--color-line)]")}>
      <p className="flex items-center gap-3 text-[20px] font-semibold tracking-[-0.02em]"><InboxCloserIcon className="size-10" /> {name}</p>
      <p className="mt-6 flex flex-wrap items-baseline gap-x-2.5"><span className="text-[60px] leading-none font-semibold tracking-[-0.05em]">{price}</span><span className={dark ? "text-[#c4cede]" : "text-muted"}>{per}</span></p>
      <ul className="mt-7 mb-8 flex-1 space-y-3 text-[16.5px]">{items.map((t) => <li key={t} className="flex gap-3"><Check className={cn("mt-1 size-4 shrink-0", dark ? "text-[#ffb52e]" : "text-signal")} strokeWidth={3} />{t}</li>)}</ul>
      <Link href={href} className={cn("rounded-full py-4 text-center text-[16px] font-medium transition-transform hover:-translate-y-0.5", dark ? "bg-white text-ink" : "bg-signal text-white")}>{cta}</Link>
    </div>
  );
}
