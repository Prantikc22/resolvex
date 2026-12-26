import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LinkChips, StartCta } from "@/components/marketing/Landing";
import { ShortAnswer } from "@/components/marketing/ShortAnswer";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { getGuide, guides, GUIDES_UPDATED } from "@/lib/landing/guides";
import { articleLd, breadcrumbLd, faqLd, howToLd, pageMetadata } from "@/lib/seo";
import { SetType } from "@/components/marketing/Reveal";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return {};
  return pageMetadata({ title: g.title, description: g.description, path: `/guides/${g.slug}`, keywords: g.keywords });
}

export default async function GuidePage({ params }: Props) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const stepSection = g.sections.find((s) => s.steps);
  const ld: object[] = [
    articleLd({ title: g.title, description: g.description, path: `/guides/${g.slug}`, updated: "2026-12-01" }),
    faqLd([{ q: g.question, a: g.answer }]),
    breadcrumbLd([["Guides", "/guides"], [g.title, `/guides/${g.slug}`]]),
  ];
  if (stepSection?.steps) ld.push(howToLd(g.title, stepSection.steps));
  const others = guides.filter((x) => x.slug !== g.slug).slice(0, 8);
  return (
    <>
      <JsonLd data={ld} />
      <article>
        <header className="mx-auto max-w-[860px] px-5 pt-20 pb-10 md:px-8">
          <p className="label">Guide · updated {GUIDES_UPDATED}</p>
          <h1 className="display mt-5 text-[40px] md:text-[64px]"><SetType text={`${g.title}`} now /></h1>
          <div className="mt-10"><ShortAnswer question={g.question} answer={g.answer} /></div>
        </header>
        <div className="mx-auto max-w-[860px] space-y-12 px-5 pb-16 md:px-8">
          {g.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-[28px] font-semibold tracking-[-0.03em]">{s.heading}</h2>
              {s.body && <p className="mt-4 text-[17.5px] leading-relaxed text-ink-2">{s.body}</p>}
              {s.steps && (
                <ol className="mt-5 space-y-3">
                  {s.steps.map((step, i) => (
                    <li key={step} className="flex gap-4 text-[17px] leading-relaxed"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[13px] text-paper tabular-nums">{i + 1}</span><span className="pt-0.5">{step}</span></li>
                  ))}
                </ol>
              )}
            </section>
          ))}
          <section className="rounded-[24px] bg-ink p-7 text-paper md:p-9">
            <p className="label !text-[#9aa7bd]">Where ResolveX fits</p>
            <p className="mt-3 text-[18px] leading-relaxed">{g.withResolveX}</p>
            <StartCta label="Try it free" />
          </section>
        </div>
      </article>
      <LinkChips title="Related" items={g.related} />
      <LinkChips title="More guides" items={others.map((x) => ({ label: x.title, href: `/guides/${x.slug}` }))} />
      <FinalCta />
    </>
  );
}
