import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Bot, CalendarCheck2, Inbox, KeyRound, Search, ShieldCheck, Webhook, Zap } from "lucide-react";
import { FaqList } from "@/components/marketing/FaqList";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { WorksWithColumn } from "@/components/marketing/WorksWith";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Linked — Your Meetings and Inbox Inside Claude, Cursor, Zapier and n8n | ResolveX",
  absoluteTitle: true,
  description:
    "Linked puts your ResolveX memory inside the AI and automation tools you already use. Ask Claude what you promised last week, pull decisions into Cursor, and send tasks, decisions and inbox loops to Zapier, Make or n8n with signed webhooks.",
  path: "/linked",
  keywords: ["MCP server meetings", "Claude MCP memory", "Cursor MCP", "meeting notes Zapier", "n8n meeting webhook", "Make webhook tasks", "AI memory MCP"],
});

const FAQ = [
  { q: "Which AI apps work?", a: "Any app that supports MCP over HTTP: Claude Code, Claude Desktop, Cursor, VS Code and others. You create a key in ResolveX and paste the setup we give you." },
  { q: "Does it use my ResolveX AI allowance?", a: "Searching and listing don't. Your own AI does the thinking on your own subscription. Only asking ResolveX to write a reply draft counts as one AI request." },
  { q: "Can my AI send emails for me?", a: "No. Your AI can read your memory, list open loops, write drafts and add tasks or reminders. Anything that leaves your account, like an email, still waits for your approval in ResolveX." },
  { q: "How do Zapier, Make and n8n connect?", a: "With webhooks. Paste a Zapier “Catch Hook”, Make “Custom webhook” or n8n Webhook URL, pick the events, and click Send test. To push things into ResolveX, use an HTTP step with your key." },
  { q: "How do I know a webhook really came from ResolveX?", a: "Every request is signed with HMAC-SHA256 using a secret only you see, with a timestamp to stop replays. The signature is in the X-ResolveX-Signature header." },
  { q: "Which plans include Linked?", a: "AI connections are on every plan. Webhooks are included in Pro and Founding Lifetime." },
];

const ASKS = [
  { q: "What did I promise Dana in last week's calls?", a: "Two things: the revised pricing by Friday (Tue call, 14:32) and an intro to your designer (Thu call, 03:10).", tool: "search_memory" },
  { q: "Who am I late replying to?", a: "Three people. Marco has waited 4 days for the deck. Shall I draft it with the numbers from Tuesday?", tool: "list_inbox_followups" },
  { q: "Send Priya a time to meet next week.", a: "Here's your Booked link to include: getresolvex.com/book/sam", tool: "get_booking_link" },
];

const EVENTS = [
  { e: "meeting.summarized", d: "Summary, decisions and action items, the moment a call is processed" },
  { e: "decision.captured", d: "Each decision with the exact quote" },
  { e: "task.created", d: "Tasks and promises, from meetings, the app or your AI" },
  { e: "inbox.loop_found", d: "A reply you owe, or someone who went quiet" },
  { e: "booking.created", d: "Someone booked time on your Booked page" },
];

export default function LinkedPage() {
  return (
    <>
      <JsonLd data={[faqLd(FAQ), breadcrumbLd([["Features", "/features"], ["Linked", "/linked"]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-16 pb-20 md:px-8 md:pt-24">
        <p className="label flex items-center gap-2"><span className="rounded-full bg-signal px-2 py-0.5 text-[11px] font-medium tracking-normal text-white normal-case">New</span> Linked</p>
        <h1 className="display mt-6 max-w-5xl text-[52px] md:text-[92px]">
          <SetType text="Your memory, in every tool you use." italic={["every", "tool", "you", "use."]} />
        </h1>
        <Reveal delay={0.3}>
          <p className="mt-8 max-w-2xl text-[18px] leading-relaxed text-ink-2 md:text-[20px]">Ask Claude what you agreed last Tuesday. Pull a decision into Cursor without leaving your code. Let Zapier act the moment a promise is made. ResolveX remembers; Linked puts that memory wherever you work.</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup?next=/app/linked" className="rounded-full bg-signal px-7 py-4 text-center text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5">Connect my AI, free</Link>
            <Link href="#automations" className="rounded-full border border-ink px-7 py-4 text-center text-[16px] font-medium transition-colors hover:bg-ink hover:text-paper">See automations</Link>
          </div>
        </Reveal>
        <Reveal delay={0.45}>
          <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 text-[15px] text-ink-2">
            {[["Claude", "/logos/claude.svg"], ["Cursor", "/logos/cursor.svg"], ["Zapier", "/logos/zapier.svg"], ["Make", "/logos/make.svg"], ["n8n", "/logos/n8n.svg"]].map(([n, l]) => (
              <span key={n} className="inline-flex items-center gap-2"><Image src={l} alt="" width={22} height={22} /> {n}</span>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="bg-night text-paper">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-24 md:px-8 md:py-28 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="label !text-[#9aa7bd]">Inside your AI</p>
            <h2 className="display mt-4 text-[40px] md:text-[60px]">
              <SetType text="Your AI finally knows what happened." italic={["what", "happened."]} />
            </h2>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-[#c4cede]">Claude and Cursor are brilliant, but they weren&apos;t in your meetings and they can&apos;t see your inbox. Linked gives them your source-linked memory, the replies you owe and your booking link, through MCP. Answers come with the meeting and timestamp they came from.</p>
              <ul className="mt-8 space-y-3 text-[15px]">
                {[[Search, "Search meetings, notes and decisions"], [Inbox, "List replies you owe and draft them"], [CalendarCheck2, "Share your booking link"], [Bot, "Add tasks and reminders by asking"]].map(([Icon, t]) => {
                  const I = Icon as typeof Search;
                  return <li key={t as string} className="flex items-center gap-3"><I className="size-4 text-signal" /> {t as string}</li>;
                })}
              </ul>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <div className="rounded-[26px] border border-white/10 bg-white/[0.04] p-5">
              <p className="flex items-center gap-2 border-b border-white/10 pb-3 text-[13px] text-[#9aa7bd]"><Image src="/logos/claude.svg" alt="" width={16} height={16} /> Claude · connected to ResolveX</p>
              <div className="mt-4 space-y-5">
                {ASKS.map((a) => (
                  <div key={a.q}>
                    <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-white/10 px-4 py-2.5 text-[14.5px]">{a.q}</p>
                    <p className="mt-2 text-[11.5px] text-[#7d8aa3]">Used <span className="code">{a.tool}</span></p>
                    <p className="mt-1 max-w-[92%] text-[14.5px] leading-relaxed text-[#dfe6f2]">{a.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="automations" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-24 md:px-8 md:py-28 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="label">Automations</p>
            <h2 className="display mt-4 text-[40px] md:text-[60px]">
              <SetType text="The call ends. Your systems already know." italic={["already", "know."]} />
            </h2>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-2">Decisions go to your CRM, promises become tickets, a new booking pings your team. Signed webhooks fire the moment ResolveX captures something, into Zapier, Make, n8n or your own server. And any HTTP step can add tasks and reminders back.</p>
            </Reveal>
            <div className="mt-8 flex flex-wrap gap-3 text-[13.5px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5"><ShieldCheck className="size-4" /> HMAC-SHA256 signed</span>
              <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5"><Zap className="size-4" /> Sent within seconds</span>
              <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5"><KeyRound className="size-4" /> Revocable keys</span>
            </div>
          </div>
          <Reveal delay={0.15}>
            <div className="overflow-hidden rounded-[24px] border border-line bg-card">
              {EVENTS.map((ev, i) => (
                <div key={ev.e} className={i ? "flex items-start gap-4 border-t border-line-2 p-5" : "flex items-start gap-4 p-5"}>
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-paper-2"><Webhook className="size-4" /></span>
                  <div>
                    <p className="code text-[13.5px] font-medium">{ev.e}</p>
                    <p className="mt-0.5 text-[14.5px] text-ink-2">{ev.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <WorksWithColumn focus="linked" title="Plugs into the tools you already pay for." italic={["already", "pay", "for."]} />

      <section className="border-t border-line">
        <div className="mx-auto max-w-[900px] px-5 py-24 md:px-8">
          <p className="label">Questions</p>
          <h2 className="display mt-4 text-[36px] md:text-[52px]">Linked, answered.</h2>
          <div className="mt-10"><FaqList items={FAQ} /></div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
