import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { getRole, roles } from "@/lib/roles";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ role: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return roles.map((r) => ({ role: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getRole((await params).role);
  if (!r) return {};
  return pageMetadata({ title: `ResolveX for ${r.name} — ${r.title}`, absoluteTitle: true, description: r.description, path: `/for/${r.slug}`, keywords: r.keywords });
}

export default async function RolePage({ params }: Props) {
  const r = getRole((await params).role);
  if (!r) notFound();
  const faq = r.pains.map(([q, a]) => ({ q: `How does ResolveX help ${r.name.toLowerCase()} with “${q.toLowerCase()}”?`, a }));
  return (
    <>
      <JsonLd data={[faqLd(faq), breadcrumbLd([["For", "/features"], [r.name, `/for/${r.slug}`]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-16 md:px-8">
        <p className="label">ResolveX for {r.name}</p>
        <h1 className="display mt-5 max-w-5xl text-[52px] md:text-[104px]"><SetType text={r.title} accent={r.accent} now /></h1>
        <Reveal delay={0.3}>
          <p className="mt-8 max-w-2xl text-[19px] leading-relaxed text-ink-2">{r.description}</p>
          <Link href="/signup" className="mt-10 inline-block rounded-full bg-signal px-7 py-4 text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5">Start free — no card</Link>
        </Reveal>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8">
          <p className="label">The pain</p>
          <ul className="mt-6 border-t border-ink">
            {r.pains.map(([pain, fix], i) => (
              <Reveal key={pain} delay={i * 0.06}>
                <li className="grid gap-4 border-b border-line py-8 md:grid-cols-[1fr_1fr]">
                  <p className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">{pain}</p>
                  <p className="text-[16px] leading-relaxed text-ink-2">{fix}</p>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <section className="border-t border-line bg-night text-paper">
        <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8">
          <p className="label !text-[#8592ab]">Just say it</p>
          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {r.workflows.map((w, i) => (
              <Reveal key={w.say} delay={i * 0.08} className="rounded-2xl border border-night-line p-6">
                <p className="text-[21px] leading-snug">“{w.say}”</p>
                <p className="mt-5 border-t border-night-line pt-4 text-[14.5px] text-[#9aa7bd]">{w.result}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8">
          <p className="label">Also for</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {roles.filter((x) => x.slug !== r.slug).map((o) => (
              <Link key={o.slug} href={`/for/${o.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[14px] hover:border-ink">
                {o.name} <ArrowUpRight className="size-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
