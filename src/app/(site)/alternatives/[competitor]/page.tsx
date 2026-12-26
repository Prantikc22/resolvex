import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { LinkChips, StartCta } from "@/components/marketing/Landing";
import { ShortAnswer } from "@/components/marketing/ShortAnswer";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { competitors, getCompetitor, REVIEWED } from "@/lib/compare";
import { alternativesFor, groupOf, NEED } from "@/lib/landing/alternatives";
import { absoluteUrl, breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";
import { SetType } from "@/components/marketing/Reveal";

type Props = { params: Promise<{ competitor: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return competitors.map((c) => ({ competitor: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCompetitor((await params).competitor);
  if (!c) return {};
  return pageMetadata({
    title: `Best ${c.name} alternatives (${REVIEWED}) — honest picks`,
    absoluteTitle: true,
    description: `Looking for a ${c.name} alternative? An honest list of the best options, what each is best for, and when ${c.name} is still the right choice. Including ResolveX, the AI second brain for work.`,
    path: `/alternatives/${c.slug}`,
    keywords: [`${c.name} alternative`, `${c.name} alternatives`, `best ${c.name} alternative`, `apps like ${c.name}`, `${c.name} competitors`, `free ${c.name} alternative`, `${c.name} vs`],
  });
}

const EMAIL_POINTS = [
  "Finds the replies you owe in Gmail and Outlook",
  "Catches promises you made, like “I’ll send it Friday”",
  "Shows who went quiet on you, with a nudge ready to draft",
  "Drafts in your voice, using facts from your calls and notes",
  "Nothing is sent until you tap Send",
  "Sorts mail into labels and unsubscribes in bulk, when you say so",
  "Pro $15–19/month, with dictation and meeting notes included",
];

const RX_POINTS = [
  "Dictation in any app on Mac and Windows — hold one key and talk",
  "Meetings on Zoom, Meet and Teams recorded from your device — no bot joins",
  "Suggested answers during the call, from your own past meetings",
  "Ask anything you've said or heard and get a cited answer",
  "Follow-up emails, reminders and tasks that run only after you approve",
  "Free plan; Pro $15–19/month",
];

export default async function AlternativesPage({ params }: Props) {
  const c = getCompetitor((await params).competitor);
  if (!c) notFound();
  const list = alternativesFor(c.slug);
  const email = groupOf(c.slug) === "email";
  const need = NEED[groupOf(c.slug)];
  const answer = `The best ${c.name} alternatives depend on what you need. ${email ? "If forgotten replies are the problem, ResolveX finds everyone waiting on you in Gmail or Outlook and drafts the answer, and it includes dictation and bot-free meeting notes." : `If you want one app that covers ${c.name}'s job and also remembers your work and follows through, ResolveX combines dictation, bot-free meeting memory, live in-call help and approved follow-ups.`} ${list.slice(0, 3).map((x) => `${x.name} is worth a look if ${x.chooseThem}`).join(" ")} Choose ${c.name} if ${c.chooseThem}`;
  const faq = [
    { q: `What is the best alternative to ${c.name}?`, a: answer },
    { q: `Is ResolveX a good ${c.name} alternative?`, a: `${c.shortAnswer} Choose ResolveX if ${c.chooseUs}` },
    { q: `Is there a free ${c.name} alternative?`, a: `ResolveX has a free plan with unlimited on-device transcription and monthly cloud allowances — no card required. Several tools listed here also offer free tiers; check each product's pricing page.` },
  ];
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${c.name} alternatives`,
    itemListElement: [{ name: "ResolveX", url: absoluteUrl("/") }, ...list.map((x) => ({ name: x.name, url: absoluteUrl(`/compare/${x.slug}`) }))].map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: it.url })),
  };
  return (
    <>
      <JsonLd data={[faqLd(faq), itemList, breadcrumbLd([["Alternatives", "/alternatives"], [`${c.name} alternatives`, `/alternatives/${c.slug}`]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-12 md:px-8">
        <p className="label">{c.category} · reviewed {REVIEWED}</p>
        <h1 className="display mt-5 max-w-4xl text-[44px] md:text-[80px]"><SetType text={`The best ${c.name} alternatives.`} now /></h1>
        <p className="mt-6 max-w-2xl text-[19px] leading-relaxed text-ink-2">For people who want to {need}. An honest list — including when {c.name} is still the right pick.</p>
        <div className="mt-10"><ShortAnswer question={faq[0].q} answer={answer} updated={REVIEWED} /></div>
      </section>

      <section className="mx-auto max-w-[1240px] space-y-4 px-5 pb-16 md:px-8">
        <article className="surface-forest rounded-[26px] p-7 text-paper md:p-9">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid size-8 place-items-center rounded-full bg-white text-[14px] font-semibold text-ink">1</span>
            <LogoMark className="size-8" />
            <h2 className="text-[28px] font-semibold tracking-[-0.03em]">ResolveX</h2>
            <span className="rounded-full bg-white/15 px-3 py-1 text-[12.5px]">{email ? "Best for never leaving anyone waiting" : "Best for one app that listens, remembers and follows through"}</span>
          </div>
          <ul className="mt-6 grid gap-2.5 md:grid-cols-2">
            {(email ? EMAIL_POINTS : RX_POINTS).map((p) => (
              <li key={p} className="flex gap-2.5 text-[15.5px] text-[#d5ddeb]"><Check className="mt-0.5 size-4 shrink-0 text-[#8cc8ff]" />{p}</li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-[15.5px] leading-relaxed text-[#d5ddeb]">{c.shortAnswer}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/signup" className="rounded-full bg-white px-6 py-3 text-[15px] font-medium text-ink">Try ResolveX free</Link>
            <Link href={`/compare/${c.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-6 py-3 text-[15px]">ResolveX vs {c.name} <ArrowUpRight className="size-4" /></Link>
          </div>
        </article>

        {list.map((x, i) => (
          <article key={x.slug} className="card-lift rounded-[24px] p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-ink text-[14px] font-semibold text-paper">{i + 2}</span>
              <h2 className="text-[24px] font-semibold tracking-[-0.03em]">{x.name}</h2>
              <span className="rounded-full border border-line px-3 py-1 text-[12.5px] text-muted">{x.category}</span>
            </div>
            <p className="mt-4 max-w-3xl text-[15.5px] leading-relaxed text-ink-2">{x.what}</p>
            <p className="mt-3 text-[15px]"><span className="font-medium">Best if</span> {x.chooseThem}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {x.strengths.slice(0, 3).map((s) => <li key={s} className="rounded-full bg-paper-2 px-3 py-1 text-[13px] text-ink-2">{s}</li>)}
            </ul>
            <Link href={`/compare/${x.slug}`} className="mt-5 inline-flex items-center gap-1 text-[14px] underline decoration-line underline-offset-4 hover:decoration-ink">ResolveX vs {x.name} <ArrowUpRight className="size-3.5" /></Link>
          </article>
        ))}

        <article className="rounded-[24px] border border-dashed border-line p-6 md:p-8">
          <h2 className="text-[22px] font-semibold tracking-[-0.03em]">When to stay with {c.name}</h2>
          <p className="mt-2 text-[15.5px] text-ink-2">Stick with {c.name} if {c.chooseThem} Its strengths: {c.strengths.map((t) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t)).join(", ")}.</p>
        </article>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-8">
          <h2 className="text-[30px] font-semibold tracking-[-0.03em]">Questions</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {faq.map((f) => (
              <div key={f.q} className="grid gap-2 py-5 md:grid-cols-[1fr_1.4fr]"><dt className="font-medium">{f.q}</dt><dd className="text-ink-2">{f.a}</dd></div>
            ))}
          </dl>
          <StartCta label="Start free — no card" />
        </div>
      </section>
      <LinkChips title="More alternatives" items={competitors.filter((x) => x.slug !== c.slug).map((x) => ({ label: `${x.name} alternatives`, href: `/alternatives/${x.slug}` }))} />
      <FinalCta />
    </>
  );
}
