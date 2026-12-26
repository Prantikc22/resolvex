import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { FaqList } from "@/components/marketing/FaqList";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { ShortAnswer } from "@/components/marketing/ShortAnswer";
import { JsonLd } from "@/components/seo/JsonLd";
import { competitors, getCompetitor, REVIEWED } from "@/lib/compare";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return competitors.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCompetitor((await params).slug);
  if (!c) return {};
  return pageMetadata({
    title: `ResolveX vs ${c.name}: honest comparison (${REVIEWED})`,
    absoluteTitle: true,
    description: c.shortAnswer.slice(0, 158),
    path: `/compare/${c.slug}`,
    keywords: c.keywords,
  });
}

export default async function CompareDetail({ params }: Props) {
  const c = getCompetitor((await params).slug);
  if (!c) notFound();
  const faq = [
    { q: `Is ResolveX a ${c.name} alternative?`, a: c.shortAnswer },
    { q: `When should I choose ${c.name}?`, a: `Choose ${c.name} if ${c.chooseThem}` },
    { q: "When should I choose ResolveX?", a: `Choose ResolveX if ${c.chooseUs}` },
    { q: "Does ResolveX send a bot to my meetings?", a: "No. ResolveX records from your own device, after you confirm participants have been told. It can also import Zoom and Google Meet cloud transcripts." },
    { q: "How much does ResolveX cost?", a: "ResolveX has a free plan with no card required. Pro is $19 per month and includes every capability with higher monthly allowances." },
  ];
  const others = competitors.filter((x) => x.slug !== c.slug).slice(0, 6);
  return (
    <>
      <JsonLd data={[faqLd(faq), breadcrumbLd([["Compare", "/compare"], [`vs ${c.name}`, `/compare/${c.slug}`]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-12 md:px-8">
        <Link href="/compare" className="label hover:text-ink">← All comparisons</Link>
        <h1 className="display mt-5 max-w-5xl text-[52px] md:text-[96px]">
          <SetType text={`ResolveX vs ${c.name}`} accent="ResolveX" now />
        </h1>
        <div className="mt-10 max-w-3xl">
          <ShortAnswer question={`What's the difference between ResolveX and ${c.name}?`} answer={c.shortAnswer} updated={REVIEWED} />
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-6 px-5 py-20 md:grid-cols-2 md:px-8">
          <Reveal className="rounded-2xl border border-line bg-card p-8">
            <p className="label">{c.category}</p>
            <h2 className="mt-3 text-[28px] font-semibold tracking-[-0.03em]">What {c.name} is great at</h2>
            <p className="mt-3 text-[15px] text-ink-2">{c.what}</p>
            <ul className="mt-6 space-y-2.5">
              {c.strengths.map((s) => (
                <li key={s} className="flex gap-3 text-[15px]"><Check className="mt-0.5 size-4 shrink-0 text-moss" />{s}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="rounded-2xl border border-ink bg-ink p-8 text-paper">
            <p className="label !text-[#8592ab]">Voice + memory + follow-through</p>
            <h2 className="mt-3 text-[28px] font-semibold tracking-[-0.03em]">Where ResolveX is different</h2>
            <ul className="mt-6 space-y-3">
              {c.differences.map((d) => (
                <li key={d} className="flex gap-3 text-[15px] text-[#e6ecf5]"><span className="mt-[9px] size-1.5 shrink-0 rounded-full bg-signal" />{d}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-px overflow-hidden px-5 py-20 md:grid-cols-2 md:px-8">
          <div className="border-t border-ink pt-6 md:pr-10">
            <p className="label">Choose {c.name} if</p>
            <p className="mt-3 text-[24px] leading-snug font-medium tracking-[-0.025em]">…{c.chooseThem}</p>
          </div>
          <div className="border-t border-ink pt-6 md:pl-10">
            <p className="label">Choose ResolveX if</p>
            <p className="mt-3 text-[24px] leading-snug font-medium tracking-[-0.025em]">…{c.chooseUs}</p>
          </div>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="display text-[44px]"><SetType text="Questions" /></h2>
          <FaqList items={faq} />
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8">
          <p className="label">More comparisons</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {others.map((o) => (
              <Link key={o.slug} href={`/compare/${o.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[14px] hover:border-ink">
                vs {o.name} <ArrowUpRight className="size-3.5" />
              </Link>
            ))}
          </div>
          <p className="mt-8 text-[12.5px] text-muted">Product names are trademarks of their owners. This page describes them from their public websites as of {REVIEWED}; features change — please check their sites. Spotted something outdated? Email hello@resolutex.com.</p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
