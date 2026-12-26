import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Cloud, Code2, Server } from "lucide-react";
import { FaqList } from "@/components/marketing/FaqList";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { OPEN_SOURCE } from "@/lib/open-source";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "ResolveX is Open Source — Self-Host the Whole App (AGPL-3.0) | ResolveX",
  absoluteTitle: true,
  description:
    "The complete ResolveX source is on GitHub under AGPL-3.0: web app, API, desktop and iPhone apps, Inbox Closer, Booked and Linked. Self-host it with no limits, or use ResolveX Cloud and skip the servers.",
  path: "/open-source",
  keywords: ["open source AI assistant", "self-hosted meeting notes", "open source Otter alternative", "self-hosted dictation", "open source email follow up", "open source Calendly alternative"],
});

const FAQ = [
  { q: "Is it really the whole app?", a: "Yes. The same code that runs getresolvex.com: the web app and API, the Mac and Windows app, the iPhone app, Inbox Closer, Booked and Linked. There's no separate “enterprise” edition hidden away." },
  { q: "What does self-hosting cost?", a: "The code is free. You pay for what you run: a Supabase project (free tier works to start), your AI usage on OpenRouter, and optionally Composio for Gmail and Calendar sign-in. For one person that's usually a few dollars a month." },
  { q: "Why AGPL?", a: "You can use, change and self-host it freely, for yourself or your company. If you offer a modified version to others as a service, you share your changes under the same license. That keeps it open for everyone." },
  { q: "Why would I pay for Cloud then?", a: "Time. Cloud has one-click Gmail, Outlook and Calendar sign-in, signed apps for Mac, Windows, iPhone and Android, daily inbox scans, backups, updates and support, with nothing to run. And it pays for the people who build the open-source version." },
  { q: "Can I just run Inbox Closer?", a: "Yes. Inbox Closer Community is a separate small app that works with any IMAP mailbox and your own AI key. One Docker command, no database to set up." },
];

export default function OpenSourcePage() {
  return (
    <>
      <JsonLd data={[faqLd(FAQ), breadcrumbLd([["Open source", "/open-source"]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-16 pb-20 md:px-8 md:pt-24">
        <p className="label">Open source · AGPL-3.0</p>
        <h1 className="display mt-6 max-w-5xl text-[52px] md:text-[92px]">
          <SetType text="All of ResolveX. Yours to run." accent="Yours to run." now />
        </h1>
        <Reveal delay={0.3}>
          <p className="mt-8 max-w-2xl text-[18px] leading-relaxed text-ink-2 md:text-[20px]">Every line that runs getresolvex.com is on GitHub: dictation, meeting memory, follow-ups, Inbox Closer, Booked and Linked, plus the desktop and iPhone apps. Read it, audit it, change it, host it yourself.</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={OPEN_SOURCE.app} className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-[16px] font-medium text-paper transition-transform hover:-translate-y-0.5"><Code2 className="size-4" /> View on GitHub</a>
            <a href={OPEN_SOURCE.selfHosting} className="inline-flex items-center justify-center gap-2 rounded-full border border-ink px-7 py-4 text-[16px] font-medium transition-colors hover:bg-ink hover:text-paper">Self-hosting guide <ArrowUpRight className="size-4" /></a>
          </div>
        </Reveal>
      </section>

      <section className="border-t border-line bg-paper-2">
        <div className="mx-auto grid max-w-[1240px] gap-4 px-5 py-20 md:grid-cols-2 md:px-8">
          <Reveal>
            <div className="h-full rounded-[26px] border border-line bg-card p-7">
              <span className="grid size-11 place-items-center rounded-xl bg-paper-2"><Server className="size-5" /></span>
              <h2 className="mt-6 text-[26px] font-semibold tracking-[-0.03em]">Self-host</h2>
              <p className="mt-2 text-[15.5px] text-ink-2">For people who want full control and don&apos;t mind running a server.</p>
              <ul className="mt-6 space-y-2.5 text-[15px]">
                {["Every feature, no plan limits", "Your own database and AI keys", "Docker or plain Node.js", "Build and sign the apps yourself", "Community help on GitHub"].map((t) => (
                  <li key={t} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-moss" /> {t}</li>
                ))}
              </ul>
              <pre className="code mt-7 overflow-x-auto rounded-xl bg-night p-4 text-[12.5px] leading-relaxed text-paper">{`git clone ${OPEN_SOURCE.app}.git
cd resolvex && cp .env.example .env
npm install && npm run db:migrate
docker compose up -d --build`}</pre>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="h-full rounded-[26px] bg-ink p-7 text-paper">
              <span className="grid size-11 place-items-center rounded-xl bg-signal"><Cloud className="size-5" /></span>
              <h2 className="mt-6 text-[26px] font-semibold tracking-[-0.03em]">ResolveX Cloud</h2>
              <p className="mt-2 text-[15.5px] text-[#c4cede]">The same app, hosted. For people who&apos;d rather spend the afternoon on their work.</p>
              <ul className="mt-6 space-y-2.5 text-[15px]">
                {["Ready in a minute, with a free plan to start", "One-click Gmail, Outlook and Calendar", "Signed Mac, Windows, iPhone and Android apps", "Daily inbox scans on Pro, backups and updates", "Email support, priority on Pro"].map((t) => (
                  <li key={t} className="flex gap-2.5"><Check className="mt-0.5 size-4 shrink-0 text-signal" /> {t}</li>
                ))}
              </ul>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/signup" className="rounded-full bg-signal px-6 py-3.5 text-center text-[15px] font-medium text-white transition-transform hover:-translate-y-0.5">Start free</Link>
                <Link href="/pricing" className="rounded-full border border-white/25 px-6 py-3.5 text-center text-[15px] font-medium hover:border-white">See pricing</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-20 md:grid-cols-[1fr_1.2fr] md:px-8">
          <div>
            <p className="label">Just the inbox</p>
            <h2 className="display mt-4 text-[36px] md:text-[52px]"><SetType text="Inbox Closer Community" /></h2>
          </div>
          <div>
            <p className="text-[17px] leading-relaxed text-ink-2">A small standalone app that finds every reply you owe and everyone who owes you one, over IMAP, and saves the reply to your Drafts. Works with Gmail, Outlook.com, Fastmail and any IMAP mailbox, with OpenRouter, OpenAI or a local model. No database to set up.</p>
            <a href={OPEN_SOURCE.inboxCloser} className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink px-6 py-3.5 text-[15px] font-medium transition-colors hover:bg-ink hover:text-paper">Inbox Closer on GitHub <ArrowUpRight className="size-4" /></a>
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[900px] px-5 py-24 md:px-8">
          <p className="label">Questions</p>
          <h2 className="display mt-4 text-[36px] md:text-[52px]"><SetType text="Open source, answered." /></h2>
          <div className="mt-10"><FaqList items={FAQ} /></div>
        </div>
      </section>
    </>
  );
}
