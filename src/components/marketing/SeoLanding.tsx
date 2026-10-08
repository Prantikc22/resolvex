import { ArrowRight, Check, Play } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/marketing/Header";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { ResolveWidget } from "@/components/widget/ResolveWidget";
import { money, pricing } from "@/lib/pricing";
import { competitors } from "@/lib/competitors";
import { features } from "@/lib/seo-pages/features";
import { industries } from "@/lib/seo-pages/industries";
import type { LandingContent } from "@/lib/seo-pages/types";

type Crumb = [label: string, href: string];

/** Shared layout for feature, industry and integration landing pages. */
export function SeoLanding({
  page,
  crumbs,
  visual,
  children,
}: {
  page: LandingContent;
  crumbs: Crumb[];
  visual?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const related = (page.related ?? [])
    .map((slug) => features.find((item) => item.slug === slug))
    .filter((item) => item && item.slug !== page.slug) as LandingContent[];

  return (
    <main className="bg-[#f5f4ef] text-[#151619]">
      <Header />
      <section className="px-4 pb-20 pt-36 sm:px-6 md:pb-24 md:pt-44">
        <div className="mx-auto max-w-[1100px] text-center">
          <nav aria-label="Breadcrumb" className="text-sm text-[#6b6e75]">
            <Link href="/" className="hover:text-[#151619]">
              Home
            </Link>
            {crumbs.map(([label, href], index) => (
              <span key={href}>
                {" / "}
                {index === crumbs.length - 1 ? (
                  <span aria-current="page">{label}</span>
                ) : (
                  <Link href={href} className="hover:text-[#151619]">
                    {label}
                  </Link>
                )}
              </span>
            ))}
          </nav>
          {visual && <div className="mt-8 flex justify-center">{visual}</div>}
          <div className="mt-6 text-xs font-bold uppercase tracking-[.14em] text-[#ff5c35]">
            {page.eyebrow}
          </div>
          <h1 className="mx-auto mt-5 max-w-4xl text-balance text-5xl font-semibold leading-[.95] tracking-[-.055em] md:text-7xl">
            {page.h1}
            <span className="mt-2 block font-display font-normal italic text-[#ff5c35]">
              {page.h1Accent}
            </span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-[#5b5e66]">
            {page.intro}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="button-bright flex h-14 items-center justify-center gap-2 rounded-[6px] bg-[#ff5c35] px-7 text-sm font-semibold text-white"
            >
              Start free {pricing.trialDays}-day trial <ArrowRight size={16} />
            </Link>
            <Link
              href="/demo"
              className="flex h-14 items-center justify-center gap-2 rounded-[6px] border border-black/12 bg-white px-7 text-sm font-semibold"
            >
              <Play size={14} fill="currentColor" /> Try the live demo
            </Link>
          </div>
          <p className="mt-4 text-sm text-[#6b6e75]">
            {money(pricing.agent)} per agent seat ·{" "}
            {pricing.includedResolutions} AI resolutions included · no sales
            call needed
          </p>
        </div>
      </section>

      <section className="bg-white px-4 py-20 sm:px-6 md:py-28">
        <div className="mx-auto max-w-[1100px]">
          <h2 className="max-w-3xl text-balance text-4xl font-semibold tracking-[-.045em] md:text-5xl">
            Why teams choose ResolveX for {page.name.toLowerCase()}
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {page.benefits.map(([title, copy]) => (
              <div
                key={title}
                className="rounded-[14px] border border-black/10 bg-[#fafaf8] p-7"
              >
                <h3 className="text-xl font-semibold tracking-[-.02em]">
                  {title}
                </h3>
                <p className="mt-3 text-[15px] leading-relaxed text-[#5b5e66]">
                  {copy}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {children}

      <section className="px-4 py-20 sm:px-6 md:py-28">
        <div className="mx-auto grid max-w-[1100px] gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-balance text-4xl font-semibold tracking-[-.045em]">
              How to get started
            </h2>
            <ol className="mt-8 space-y-3">
              {page.steps.map((step, index) => (
                <li
                  key={step}
                  className="flex gap-4 rounded-[12px] bg-white p-5 text-[15px] leading-relaxed"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#111318] text-sm font-semibold text-white">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-[14px] bg-[#111318] p-7 text-white md:p-9">
            <h2 className="text-3xl font-semibold tracking-[-.04em]">
              What it handles
            </h2>
            <ul className="mt-7 space-y-4">
              {page.examples.map((example) => (
                <li
                  key={example}
                  className="flex gap-3 text-[15px] leading-relaxed text-white/80"
                >
                  <Check size={17} className="mt-0.5 shrink-0 text-[#d8ff70]" />
                  {example}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-[#c5dcff] px-4 py-16 sm:px-6">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-semibold tracking-[-.04em]">
              Simple pricing, one plan
            </h2>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#35506f]">
              {money(pricing.agent)} per agent seat per month or{" "}
              {money(pricing.annualSeat)} per year.{" "}
              {pricing.includedResolutions} AI resolutions included, then{" "}
              {money(pricing.resolution)} per completed resolution. Voice from
              $0.19 per minute. Collaborators are free.
            </p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[6px] bg-[#111318] px-6 text-sm font-semibold text-white"
          >
            See pricing <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <section className="bg-white px-4 py-20 sm:px-6 md:py-28">
        <div className="mx-auto max-w-[900px]">
          <h2 className="text-4xl font-semibold tracking-[-.045em]">
            Frequently asked questions
          </h2>
          <div className="mt-8 divide-y divide-black/8 rounded-[14px] border border-black/10">
            {page.faq.map(([question, answer]) => (
              <details key={question} className="group p-5" open>
                <summary className="cursor-pointer list-none text-[16px] font-semibold">
                  {question}
                </summary>
                <p className="mt-3 text-[15px] leading-relaxed text-[#5b5e66]">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <RelatedLinks related={related} />

      <section className="bg-[#ff5c35] px-4 py-20 text-center text-white sm:px-6 md:py-28">
        <h2 className="mx-auto max-w-3xl text-balance text-5xl font-semibold leading-[.95] tracking-[-.055em] md:text-6xl">
          Try ResolveX free for {pricing.trialDays} days.
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">
          Set up in an afternoon. Cancel any time before the trial ends.
        </p>
        <Link
          href="/signup"
          className="mt-8 inline-flex h-14 items-center gap-2 rounded-[6px] bg-white px-8 text-sm font-semibold text-[#151619]"
        >
          Start free trial <ArrowRight size={16} />
        </Link>
      </section>
      <MarketingFooter cta={false} />
      <ResolveWidget />
    </main>
  );
}

/** Internal links that spread authority across the keyword pages. */
export function RelatedLinks({ related }: { related: LandingContent[] }) {
  const popular = competitors.filter((item) => item.popular).slice(0, 4);
  return (
    <section className="px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-[1100px] gap-10 md:grid-cols-3">
        <LinkColumn
          title="Related features"
          links={(related.length ? related : features.slice(0, 4)).map(
            (item) => [item.name, `/features/${item.slug}`],
          )}
          more={["All features", "/features"]}
        />
        <LinkColumn
          title="By industry"
          links={industries
            .slice(0, 5)
            .map((item) => [
              `AI customer service for ${item.name.toLowerCase()}`,
              `/use-cases/${item.slug}`,
            ])}
          more={["All use cases", "/use-cases"]}
        />
        <LinkColumn
          title="Compare"
          links={popular.map((item) => [
            `${item.name} alternatives`,
            `/alternatives/${item.slug}`,
          ])}
          more={["All comparisons", "/compare"]}
        />
      </div>
    </section>
  );
}

function LinkColumn({
  title,
  links,
  more,
}: {
  title: string;
  links: Crumb[];
  more: Crumb;
}) {
  return (
    <div>
      <h2 className="text-sm font-bold uppercase tracking-[.12em] text-[#6b6e75]">
        {title}
      </h2>
      <ul className="mt-4 space-y-2.5">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link
              href={href}
              className="text-[15px] font-medium hover:text-[#ff5c35]"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <Link
        href={more[1]}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#ff5c35]"
      >
        {more[0]} <ArrowRight size={13} />
      </Link>
    </div>
  );
}
