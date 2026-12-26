import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { FaqList } from "@/components/marketing/FaqList";
import { FeatureDemo } from "@/components/marketing/FeatureDemo";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { SpeechAssemble } from "@/components/marketing/SpeechAssemble";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { features, getFeature } from "@/lib/features";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return features.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const f = getFeature((await params).slug);
  if (!f) return {};
  return pageMetadata({ title: f.metaTitle, absoluteTitle: true, description: f.description, path: `/features/${f.slug}`, keywords: f.keywords });
}

export default async function FeaturePage({ params }: Props) {
  const f = getFeature((await params).slug);
  if (!f) notFound();
  const related = features.filter((x) => x.slug !== f.slug).slice(0, 5);
  return (
    <>
      <JsonLd data={[faqLd(f.faq), breadcrumbLd([["Features", "/features"], [f.name, `/features/${f.slug}`]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-16 pb-20 md:px-8 md:pt-24">
        <p className="label">{f.eyebrow}</p>
        <h1 className="display mt-5 max-w-5xl text-[48px] md:text-[96px]">
          <SetType text={f.title} accent={f.accent} now />
        </h1>
        <Reveal delay={0.3}>
          <p className="mt-8 max-w-2xl text-[18px] leading-relaxed text-ink-2 md:text-[20px]">{f.description}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/signup" className="rounded-full bg-signal px-7 py-4 text-center text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5">Start free — no card</Link>
            <Link href="/download" className="rounded-full border border-ink px-7 py-4 text-center text-[16px] font-medium transition-colors hover:bg-ink hover:text-paper">Download for Mac</Link>
          </div>
        </Reveal>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8">
          <FeatureDemo demo={f.demo} />
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-px px-5 py-20 md:grid-cols-3 md:px-8">
          {f.steps.map(([title, body], i) => (
            <Reveal key={title} delay={i * 0.1} className="border-t border-ink pt-6 md:pr-10">
              <p className="mono text-[12px] text-muted">0{i + 1}</p>
              <h2 className="mt-3 text-[26px] font-semibold tracking-[-0.03em]">{title}</h2>
              <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{body}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="border-t border-line bg-paper-2/60">
        <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8">
          <p className="label">Details</p>
          <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
            {f.details.map(([title, body]) => (
              <div key={title} className="bg-card p-7">
                <p className="text-[17px] font-medium tracking-[-0.01em]">{title}</p>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="label">Questions</p>
            <h2 className="display mt-4 text-[44px]"><SetType text={`About ${f.name.toLowerCase()}`} /></h2>
          </div>
          <FaqList items={f.faq} />
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-8">
          <p className="label">Part of one product</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {related.map((r) => (
              <Link key={r.slug} href={`/features/${r.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[14px] transition-colors hover:border-ink">
                {r.name} <ArrowUpRight className="size-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      {f.slug === "ai-dictation" && <SpeechAssemble />}
      <FinalCta />
    </>
  );
}
