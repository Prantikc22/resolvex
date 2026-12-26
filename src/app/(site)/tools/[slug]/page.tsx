import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { FaqList } from "@/components/marketing/FaqList";
import { ToolRuntime } from "@/components/tools/ToolRuntime";
import { JsonLd } from "@/components/seo/JsonLd";
import { getTool, tools } from "@/lib/tools";
import { absoluteUrl, breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";
import { SetType } from "@/components/marketing/Reveal";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return tools.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getTool((await params).slug);
  if (!t) return {};
  return pageMetadata({ title: `${t.title} | Free`, absoluteTitle: true, description: t.description, path: `/tools/${t.slug}`, keywords: t.keywords });
}

export default async function ToolPage({ params }: Props) {
  const t = getTool((await params).slug);
  if (!t) notFound();
  const others = tools.filter((x) => x.slug !== t.slug).slice(0, 6);
  return (
    <>
      <JsonLd
        data={[
          faqLd(t.faq),
          breadcrumbLd([["Free tools", "/tools"], [t.name, `/tools/${t.slug}`]]),
          { "@context": "https://schema.org", "@type": "WebApplication", name: t.name, url: absoluteUrl(`/tools/${t.slug}`), applicationCategory: "UtilitiesApplication", operatingSystem: "Any (web browser)", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: t.description, publisher: { "@type": "Organization", name: "Resolutex" } },
          { "@context": "https://schema.org", "@type": "HowTo", name: `How to use the ${t.name}`, step: t.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, text: s })) },
        ]}
      />
      <section className="mx-auto max-w-[1240px] px-5 pt-16 pb-10 md:px-8">
        <Link href="/tools" className="label hover:text-ink">← Free tools</Link>
        <h1 className="display mt-4 max-w-4xl text-[40px] md:text-[64px]"><SetType text={`${t.title}`} now /></h1>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-ink-2">{t.description}</p>
      </section>
      <section className="mx-auto max-w-[1240px] px-5 pb-16 md:px-8">
        <ToolRuntime tool={t} />
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-16 md:px-8 lg:grid-cols-[1fr_1fr]">
          <div>
            <h2 className="text-[26px] font-semibold tracking-[-0.03em]">How to use it</h2>
            <ol className="mt-5 space-y-3">
              {t.steps.map((s, i) => (
                <li key={s} className="flex gap-4 text-[16px]"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[13px] text-paper tabular-nums">{i + 1}</span>{s}</li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-[26px] font-semibold tracking-[-0.03em]">Questions</h2>
            <div className="mt-3"><FaqList items={t.faq} /></div>
          </div>
        </div>
      </section>
      <section className="border-t border-line bg-night text-paper">
        <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-6 px-5 py-14 md:flex-row md:items-center md:px-8">
          <p className="max-w-2xl text-[24px] leading-snug font-medium tracking-[-0.02em]">{t.cta}</p>
          <Link href="/signup" className="group inline-flex items-center gap-2 self-start rounded-full bg-signal px-6 py-3.5 text-[15px] font-medium text-white">Try ResolveX free <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></Link>
        </div>
      </section>
      <section className="mx-auto max-w-[1240px] px-5 py-14 md:px-8">
        <p className="label">More free tools</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {others.map((o) => (
            <Link key={o.slug} href={`/tools/${o.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[14px] hover:border-ink">{o.name} <ArrowUpRight className="size-3.5" /></Link>
          ))}
        </div>
      </section>
    </>
  );
}
