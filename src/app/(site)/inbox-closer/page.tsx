import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bot, Check, Clock, Code2, Laptop, Smartphone, Webhook, EyeOff, Hand, MailQuestion, MessageSquareReply, Minus, Mic, Send, ShieldCheck, Sunrise } from "lucide-react";
import { FaqList } from "@/components/marketing/FaqList";
import { InboxCloserDemo } from "@/components/marketing/InboxCloserDemo";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { WorksWithColumn } from "@/components/marketing/WorksWith";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Inbox Closer — Find Every Reply You Owe, Drafted in Your Voice | ResolveX",
  absoluteTitle: true,
  description:
    "Inbox Closer reads your Gmail or Outlook and finds every reply you owe, every promise you made and everyone who went quiet on you. It drafts the reply in your voice, with facts from your meetings, and sends only when you approve.",
  path: "/inbox-closer",
  keywords: ["email follow up app", "never forget to reply email", "AI email assistant Gmail", "Superhuman alternative", "Inbox Zero alternative", "email reminder unanswered", "AI reply drafts", "follow up on unanswered emails"],
});

const WHERE = [
  { logo: "/logos/gmail.svg", title: "In your Gmail drafts", body: "Save any reply as a Gmail draft, threaded under the original, and send it from Gmail as usual." },
  { icon: Smartphone, title: "On your iPhone", body: "Your owed replies on the Today screen. Draft, tweak and send between meetings." },
  { icon: Laptop, title: "On your Mac and PC", body: "A quiet count on the desktop app's home screen, one click from the full list." },
  { icon: Bot, title: "Inside Claude and Cursor", body: "Ask your AI “who am I late replying to?” through Linked, and get the list with drafts." },
  { icon: Webhook, title: "In Zapier, Make and n8n", body: "Every new loop can post to Slack, create a CRM task or ping your team, automatically." },
  { logo: "/logos/outlook.svg", title: "In Outlook too", body: "Microsoft 365 and Outlook.com work the same way, with replies sent in the right thread." },
];

const STORIES = [
  {
    title: "The deal that went quiet.",
    lost: "A buyer asked for revised pricing on Monday. It sat under 60 newer emails. By Thursday they'd signed with someone who answered.",
    caught: "Flagged Monday night: “Dana is waiting on the revised pricing.” Reply drafted with the numbers from your call.",
  },
  {
    title: "The promise you forgot you made.",
    lost: "“I'll send the deck by Friday,” you wrote, then three meetings happened. Friday came and went. Nobody said anything. They noticed.",
    caught: "Your own words, tracked like a deadline: “You promised Marco the deck by Friday.” Due date and all.",
  },
  {
    title: "The intro that died in your inbox.",
    lost: "A warm introduction, a proposal, a “let's find time.” No reply on either side, and the opportunity quietly expired.",
    caught: "“Priya hasn't answered for 5 days.” A friendly nudge, written and waiting for your tap.",
  },
];

const CATCHES = [
  "Questions people asked you that you never answered",
  "Promises you made in writing (“I'll send…”, “will get back to you…”)",
  "Deadlines inside emails: “before Thursday”, “by end of month”",
  "Proposals, intros and asks where the other side went quiet",
  "Threads you also discussed on a call, linked to the meeting",
];
const IGNORES = ["Newsletters and promotions", "Receipts, alerts and notifications", "Calendar confirmations", "Threads already answered", "Anything with no real expectation"];

const COMPARE: [string, string, string][] = [
  ["Works inside the Gmail or Outlook you already use", "yes", "Switch to a new email app"],
  ["Knows what was promised on your calls", "yes", "no"],
  ["Finds replies you're owed, not only replies you owe", "yes", "partial"],
  ["Drafts with facts from your meetings and notes", "yes", "no"],
  ["Phone, Mac, Windows and web, one account", "yes", "partial"],
  ["Included with dictation, meeting notes and memory", "yes", "no"],
];

const FAQ = [
  { q: "Does Inbox Closer send emails by itself?", a: "Never. It finds open loops and drafts replies. Every email waits for you to read, edit and tap Send. You can also save the reply to your Gmail drafts instead." },
  { q: "What does it store from my inbox?", a: "For each open loop: the subject, who it's with, and one short quote that explains why it was flagged. Message bodies are read to make the decision and to write a draft, then discarded. Disconnect at any time and access stops immediately." },
  { q: "Which email providers work?", a: "Gmail and Google Workspace, and Outlook with Microsoft 365 or Outlook.com. You sign in on Google's or Microsoft's own page." },
  { q: "How is this different from Superhuman or Inbox Zero?", a: "Those are email clients or inbox cleaners. Inbox Closer doesn't replace your inbox; it watches for broken promises in it and connects them to what was said in your meetings, so the draft already knows the answer." },
  { q: "What do I get for free?", a: "A full scan of your last week every 7 days, the count of every open loop, and the top three in full with drafted replies. Pro and Founding Lifetime scan every morning, show every loop and draft every reply." },
  { q: "Will it understand my writing style?", a: "Drafts follow the tone and length of your own earlier replies in the thread. If a reply needs something it doesn't know, it leaves a clearly marked [placeholder] and won't let you send until you fill it in." },
];

export default function InboxCloserPage() {
  return (
    <>
      <JsonLd data={[faqLd(FAQ), breadcrumbLd([["Features", "/features"], ["Inbox Closer", "/inbox-closer"]])]} />

      <section className="mx-auto max-w-[1240px] px-5 pt-16 pb-16 md:px-8 md:pt-24">
        <p className="label flex items-center gap-2"><span className="rounded-full bg-signal px-2 py-0.5 text-[11px] font-medium tracking-normal text-white normal-case">New</span> Inbox Closer</p>
        <h1 className="display mt-6 max-w-5xl text-[52px] md:text-[104px]">
          <SetType text="Never be the one who forgot to reply." italic={["forgot", "to", "reply."]} />
        </h1>
        <Reveal delay={0.3}>
          <p className="mt-8 max-w-2xl text-[18px] leading-relaxed text-ink-2 md:text-[21px]">
            Inbox Closer finds every reply you owe, every promise you made and everyone who went quiet on you. Then it writes the reply in your voice, with the facts from your meetings, and waits for one tap.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup?next=/app/inbox-closer" className="rounded-full bg-signal px-7 py-4 text-center text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5">See how many replies you owe, free</Link>
            <Link href="#how" className="rounded-full border border-ink px-7 py-4 text-center text-[16px] font-medium transition-colors hover:bg-ink hover:text-paper">How it works</Link>
          </div>
          <p className="mt-4 text-[13.5px] text-muted">Gmail and Outlook · nothing is sent without your approval · 30-second setup</p>
        </Reveal>
        <Reveal delay={0.45} className="mt-16">
          <InboxCloserDemo />
        </Reveal>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
          <p className="label">The quiet cost</p>
          <h2 className="display mt-4 max-w-4xl text-[40px] md:text-[64px]">
            <SetType text="Nobody complains about the reply you never sent. They just move on." italic={["move", "on."]} />
          </h2>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {STORIES.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1}>
                <article className="flex h-full flex-col rounded-[24px] border border-line bg-card p-6">
                  <h3 className="text-[21px] font-semibold tracking-[-0.03em]">{s.title}</h3>
                  <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink-2">{s.lost}</p>
                  <div className="mt-6 rounded-2xl bg-signal-wash p-4">
                    <p className="label !text-signal-ink">Inbox Closer</p>
                    <p className="mt-1.5 text-[14.5px] leading-snug text-ink">{s.caught}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="surface-forest scroll-mt-20">
        <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
          <p className="label !text-forest-ink">How it works</p>
          <h2 className="display mt-4 max-w-3xl text-[40px] text-paper md:text-[64px]">
            <SetType text="Thirty seconds to set up. Then it just keeps watch." italic={["keeps", "watch."]} />
          </h2>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {[
              { icon: MailQuestion, title: "Connect your inbox", body: "Sign in with Google or Microsoft on their own page. Inbox Closer reads your last two weeks and shows you every open loop, right away." },
              { icon: Sunrise, title: "It checks every morning", body: "New questions, new promises, people who went quiet. Loops you've already closed disappear by themselves when you reply." },
              { icon: Send, title: "You tap Send", body: "Each reply is drafted in your voice, with facts from your calls and notes. Edit anything. Nothing leaves until you approve it." },
            ].map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1}>
                <div className="h-full rounded-[24px] border border-forest-line bg-forest-2 p-6 text-paper">
                  <span className="grid size-11 place-items-center rounded-xl bg-paper text-ink"><s.icon className="size-5" /></span>
                  <p className="mono mt-6 text-[12px] text-forest-ink">0{i + 1}</p>
                  <h3 className="mt-1 text-[21px] font-semibold tracking-[-0.03em]">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-forest-ink">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
          <p className="label">Wherever you work</p>
          <h2 className="display mt-4 max-w-4xl text-[40px] md:text-[60px]">
            <SetType text="Your open loops follow you around. Politely." italic={["Politely."]} />
          </h2>
          <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {WHERE.map((w, i) => (
              <Reveal key={w.title} delay={i * 0.06}>
                <div className="flex h-full gap-4 rounded-[22px] border border-line bg-card p-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-paper-2">
                    {w.logo ? <Image src={w.logo} alt="" width={22} height={22} /> : w.icon ? <w.icon className="size-5" /> : null}
                  </span>
                  <div>
                    <p className="text-[16px] font-medium">{w.title}</p>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-2">{w.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-24 md:px-8 md:py-28 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="label">Only ResolveX can do this</p>
            <h2 className="display mt-4 text-[40px] md:text-[60px]">
              <SetType text="It remembers what you said on the call." italic={["on", "the", "call."]} />
            </h2>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-2">Email tools only see email. ResolveX also hears your meetings, with no bot in the call. So when the follow-up email arrives, Inbox Closer already knows what you promised, and the draft already has the answer.</p>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <ol className="relative space-y-4 border-l-2 border-line pl-7">
              {[
                { icon: Mic, when: "Tuesday · call with Dana", text: "“I'll get you the revised pricing by Thursday, with onboarding included.”", tone: "bg-brick text-white" },
                { icon: MailQuestion, when: "Thursday · email from Dana", text: "“Hi, any update on the pricing?”", tone: "bg-amber-wash text-amber" },
                { icon: Hand, when: "Thursday · Inbox Closer", text: "You promised this on Tuesday's call. Draft ready, with the seat count and the onboarding detail from your notes.", tone: "bg-signal text-white" },
                { icon: MessageSquareReply, when: "Thursday · you", text: "Read it, tap Send. Loop closed before lunch.", tone: "bg-moss text-white" },
              ].map((e) => (
                <li key={e.when} className="relative rounded-2xl border border-line bg-card p-4">
                  <span className={`absolute -left-[45px] top-4 grid size-8 place-items-center rounded-full ${e.tone}`}><e.icon className="size-4" /></span>
                  <p className="text-[12.5px] text-muted">{e.when}</p>
                  <p className="mt-1 text-[15px] leading-snug">{e.text}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-paper-2">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-24 md:grid-cols-2 md:px-8">
          <Reveal>
            <div className="h-full rounded-[24px] border border-ink bg-ink p-7 text-paper">
              <p className="label !text-[#9aa7bd]">What it catches</p>
              <ul className="mt-5 space-y-3">
                {CATCHES.map((c) => <li key={c} className="flex gap-3 text-[15.5px]"><Check className="mt-0.5 size-4 shrink-0 text-[#8fd3a8]" />{c}</li>)}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="h-full rounded-[24px] border border-line bg-card p-7">
              <p className="label">What it leaves alone</p>
              <ul className="mt-5 space-y-3">
                {IGNORES.map((c) => <li key={c} className="flex gap-3 text-[15.5px] text-ink-2"><EyeOff className="mt-0.5 size-4 shrink-0 text-muted" />{c}</li>)}
              </ul>
              <p className="mt-6 text-[13.5px] leading-relaxed text-muted">It&apos;s strict on purpose. A short list you trust beats a long one you ignore. Wrong flag? One tap dismisses it.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
          <p className="label">Inbox Closer vs. switching email apps</p>
          <h2 className="display mt-4 max-w-3xl text-[40px] md:text-[60px]">
            <SetType text="Keep your inbox. Lose the dropped threads." italic={["dropped", "threads."]} />
          </h2>
          <div className="mt-12 overflow-x-auto rounded-[22px] border border-line bg-card">
            <table className="w-full min-w-[620px] text-[15px]">
              <thead>
                <tr className="border-b border-line text-left">
                  <th className="px-5 py-4 font-medium text-muted" />
                  <th className="px-5 py-4 font-semibold">ResolveX Inbox Closer</th>
                  <th className="px-5 py-4 font-medium text-muted">Email clients and inbox cleaners</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([label, ours, theirs]) => (
                  <tr key={label} className="border-b border-line-2 last:border-0">
                    <td className="px-5 py-3.5">{label}</td>
                    <td className="px-5 py-3.5">{ours === "yes" ? <Check className="size-5 text-moss" /> : ours}</td>
                    <td className="px-5 py-3.5 text-muted">{theirs === "no" ? <Minus className="size-5 text-faint" /> : theirs === "partial" ? "Some" : theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
            <div>
              <p className="label">Start free</p>
              <h2 className="display mt-4 text-[40px] md:text-[60px]">
                <SetType text="Find out your number. It's free." italic={["your", "number."]} />
              </h2>
              <Reveal delay={0.2}>
                <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-2">Most people are surprised by how many threads are waiting on them. The free scan shows you exactly how many, and closes the top three for you.</p>
                <Link href="/signup?next=/app/inbox-closer" className="mt-8 inline-flex items-center gap-2 rounded-full bg-signal px-7 py-4 text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5">Scan my inbox free <ArrowUpRight className="size-4" /></Link>
              </Reveal>
            </div>
            <Reveal delay={0.1}>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[24px] border border-line bg-card p-6">
                  <p className="text-[20px] font-medium">Free</p>
                  <ul className="mt-5 space-y-2.5 text-[14.5px] text-ink-2">
                    {["A full scan every 7 days", "Count of every open loop", "Top 3 loops in full", "Drafted replies for those 3", "Gmail or Outlook"].map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-moss" />{f}</li>)}
                  </ul>
                </div>
                <div className="rounded-[24px] border border-ink bg-ink p-6 text-paper">
                  <p className="flex items-center justify-between text-[20px] font-medium">Pro <span className="rounded-full bg-signal px-2.5 py-1 text-[12px] font-medium">Included</span></p>
                  <ul className="mt-5 space-y-2.5 text-[14.5px] text-[#d5ddeb]">
                    {["Scans every morning", "Every loop, in full", "A draft for every reply and nudge", "Linked to your meetings and notes", "Plus dictation, meeting notes, memory and Booked"].map((f) => <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-[#8fd3a8]" />{f}</li>)}
                  </ul>
                  <Link href="/pricing" className="mt-6 inline-flex items-center gap-1.5 text-[14px] underline decoration-white/30 underline-offset-4">See Pro pricing <ArrowUpRight className="size-3.5" /></Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <WorksWithColumn focus="inbox" title="Closes loops across the apps you already use." italic={["apps", "you", "already", "use."]} />

      <section className="border-t border-line bg-paper-2">
        <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8">
          <p className="label">Privacy first, open source</p>
          <h2 className="display mt-4 max-w-3xl text-[36px] md:text-[52px]">Your inbox stays yours.</h2>
          <div className="mt-10 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Hand, title: "Nothing sends itself", body: "Every reply waits for your tap. Edit it, save it as a Gmail draft, or throw it away." },
              { icon: ShieldCheck, title: "Your own accounts", body: "You sign in on Google's or Microsoft's page. Disconnect any time and access stops at once." },
              { icon: Clock, title: "No email bodies kept", body: "Only the subject, the person and one short quote per open loop. Message text is read, then discarded." },
              { icon: Code2, title: "Open source", body: "Read every line, or run Inbox Closer Community on your own server with any IMAP mailbox.", href: "/open-source" },
            ].map((p) => (
              <div key={p.title} className="flex flex-col rounded-[22px] border border-line bg-card p-6">
                <p.icon className="size-5" />
                <p className="mt-4 text-[17px] font-medium">{p.title}</p>
                <p className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-ink-2">{p.body}</p>
                {p.href && <Link href={p.href} className="mt-4 inline-flex items-center gap-1 text-[14px] font-medium underline decoration-line underline-offset-4 hover:decoration-ink">Self-host it <ArrowUpRight className="size-3.5" /></Link>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[900px] px-5 py-24 md:px-8">
          <p className="label">Questions</p>
          <h2 className="display mt-4 text-[36px] md:text-[52px]">Inbox Closer, answered.</h2>
          <div className="mt-10"><FaqList items={FAQ} /></div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
