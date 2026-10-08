import { ArrowRight, Check, Trophy } from "lucide-react";
import Link from "next/link";
import { Header } from "@/components/marketing/Header";
import { RelatedLinks } from "@/components/marketing/SeoLanding";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import { ResolveWidget } from "@/components/widget/ResolveWidget";
import {
  categoryLabels,
  type Competitor,
  type CompetitorCategory,
  relatedCompetitors,
} from "@/lib/competitors";
import { money, pricing } from "@/lib/pricing";
import { features } from "@/lib/seo-pages/features";

const year = 2026;

const lookFor: Record<CompetitorCategory, string[]> = {
  helpdesk: [
    "AI that resolves conversations, not just suggests replies",
    "Pricing that doesn’t force a tier upgrade for AI or a help center",
    "Email, chat and phone in one inbox",
    "Free seats for people who only review or add context",
    "A migration path that lets you run both tools side by side",
  ],
  chat: [
    "AI answers grounded in your own content, with citations",
    "Email and phone in the same inbox as chat",
    "Lead capture into a real CRM",
    "Voice for visitors who would rather talk",
    "Predictable per-seat pricing rather than conversation caps",
  ],
  "ai-agent": [
    "Self-serve setup without a long sales cycle",
    "A human inbox included for clean handoff",
    "Transparent per-resolution pricing",
    "Approvals and confidence thresholds for risky actions",
    "Voice, help center and CRM without extra vendors",
  ],
  crm: [
    "Support conversations on the same contact record",
    "AI that qualifies and follows up leads automatically",
    "Website chat and voice that create leads",
    "Pricing that includes support, not just sales seats",
    "Meeting notes turned into tasks",
  ],
  voice: [
    "No-code setup instead of building on an API",
    "An all-in per-minute price that includes the models",
    "Bring your own number and carrier",
    "Transcripts, inbox and human transfer included",
    "Chat, email and help center from the same knowledge",
  ],
};

export function alternativesFaq(competitor: Competitor) {
  const others = relatedCompetitors(competitor, 3).map((item) => item.name);
  return [
    [
      `What is the best ${competitor.name} alternative?`,
      `It depends on what you need. ResolveX is the strongest choice if you want AI employees, a shared inbox, help center, voice and a sales CRM in one product for ${money(pricing.agent)} per seat. ${others.length ? `${others.join(", ")} are also worth evaluating.` : ""}`.trim(),
    ],
    [
      `Is there a cheaper alternative to ${competitor.name}?`,
      `ResolveX costs ${money(pricing.agent)} per agent seat per month with ${pricing.includedResolutions} AI resolutions included and ${money(pricing.resolution)} per resolution after. ${competitor.name}’s pricing model: ${competitor.pricingModel}`,
    ],
    [`How do I switch from ${competitor.name}?`, competitor.migration],
  ] as const;
}

export function AlternativesPage({ competitor }: { competitor: Competitor }) {
  const others = relatedCompetitors(competitor, 6);
  const faq = alternativesFaq(competitor);
  const category = categoryLabels[competitor.category].toLowerCase();
  return (
    <main className="bg-[#f5f4ef] text-[#151619]">
      <Header />
      <section className="px-4 pb-16 pt-36 sm:px-6 md:pt-44">
        <div className="mx-auto max-w-[900px]">
          <nav aria-label="Breadcrumb" className="text-sm text-[#6b6e75]">
            <Link href="/" className="hover:text-[#151619]">
              Home
            </Link>{" "}
            /{" "}
            <Link href="/compare" className="hover:text-[#151619]">
              Compare
            </Link>{" "}
            / <span aria-current="page">{competitor.name} alternatives</span>
          </nav>
          <h1 className="mt-6 text-balance text-5xl font-semibold leading-[.95] tracking-[-.055em] md:text-7xl">
            The best {competitor.name} alternatives in {year}
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-[#5b5e66]">
            {competitor.summary} If you’re evaluating other {category}, here are{" "}
            {others.length + 1} options worth a look — with an honest note on
            when {competitor.name} is still the better fit.
          </p>
          <p className="mt-3 text-sm text-[#8a8d94]">
            Updated October {year}. Pricing is described by model because list
            prices change often — check each vendor for current plans.
          </p>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6">
        <div className="mx-auto max-w-[900px] rounded-[14px] bg-white p-7 md:p-9">
          <h2 className="text-2xl font-semibold tracking-[-.03em]">
            What to look for in a {competitor.name} alternative
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {lookFor[competitor.category].map((point) => (
              <li
                key={point}
                className="flex gap-3 text-[15px] leading-relaxed"
              >
                <Check size={17} className="mt-0.5 shrink-0 text-[#3e8218]" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6">
        <ol className="mx-auto max-w-[900px] space-y-5">
          <li className="rounded-[14px] bg-[#111318] p-7 text-white md:p-9">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-white/50">1.</span>
              <h2 className="text-3xl font-semibold tracking-[-.04em]">
                ResolveX
              </h2>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d8ff70] px-3 py-1 text-xs font-bold text-[#111318]">
                <Trophy size={12} /> Best all-in-one alternative
              </span>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-white/75">
              AI employees that answer chat, email and phone calls and complete
              work in 40+ apps — with a shared inbox, help center on your domain
              and a sales CRM included.
            </p>
            <ul className="mt-5 space-y-3">
              {competitor.switchReasons.map((reason) => (
                <li
                  key={reason}
                  className="flex gap-3 text-[15px] leading-relaxed text-white/80"
                >
                  <Check size={17} className="mt-0.5 shrink-0 text-[#d8ff70]" />
                  {reason}
                </li>
              ))}
            </ul>
            <p className="mt-5 border-t border-white/10 pt-5 text-sm text-white/60">
              <b className="text-white">Pricing:</b> {money(pricing.agent)} per
              agent seat per month ({money(pricing.annualSeat)} per year),{" "}
              {pricing.includedResolutions} AI resolutions included, then{" "}
              {money(pricing.resolution)} each. Voice from $0.19 per minute.{" "}
              {pricing.trialDays}-day free trial.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[6px] bg-[#ff5c35] px-6 text-sm font-semibold text-white"
              >
                Start free trial <ArrowRight size={15} />
              </Link>
              <Link
                href={`/compare/${competitor.slug}`}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-[6px] border border-white/20 px-6 text-sm font-semibold"
              >
                ResolveX vs {competitor.name}
              </Link>
            </div>
          </li>
          {others.map((item, index) => (
            <li
              key={item.slug}
              className="rounded-[14px] border border-black/10 bg-white p-7 md:p-9"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-[#9a9da4]">
                  {index + 2}.
                </span>
                <h2 className="text-2xl font-semibold tracking-[-.03em]">
                  {item.name}
                </h2>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-[#5b5e66]">
                {item.summary}
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-[#5b5e66]">
                <b className="text-[#151619]">Good fit when:</b>{" "}
                {item.chooseThem[0]}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#5b5e66]">
                <b className="text-[#151619]">Pricing model:</b>{" "}
                {item.pricingModel}
              </p>
              <Link
                href={`/compare/${item.slug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#ff5c35]"
              >
                ResolveX vs {item.name} <ArrowRight size={13} />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-[900px]">
          <h2 className="text-3xl font-semibold tracking-[-.04em]">
            When to stay with {competitor.name}
          </h2>
          <ul className="mt-5 space-y-3">
            {competitor.chooseThem.map((reason) => (
              <li
                key={reason}
                className="text-[15px] leading-relaxed text-[#5b5e66]"
              >
                • {reason}
              </li>
            ))}
          </ul>
          <h2 className="mt-14 text-3xl font-semibold tracking-[-.04em]">
            Frequently asked questions
          </h2>
          <div className="mt-6 divide-y divide-black/8 rounded-[14px] border border-black/10">
            {faq.map(([question, answer]) => (
              <details key={question} className="p-5" open>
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

      <RelatedLinks related={features.slice(0, 4)} />
      <MarketingFooter />
      <ResolveWidget />
    </main>
  );
}
