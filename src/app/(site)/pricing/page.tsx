import type { Metadata } from "next";
import { FaqList } from "@/components/marketing/FaqList";
import { SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { PricingPlans, StackValue } from "@/components/marketing/PricingPlans";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqLd, pageMetadata, softwareLd } from "@/lib/seo";

const pricingFaq = [
  { q: "Do I need a card for the free plan?", a: "No. Create an account and use everything within the free allowances. Add a card only when you upgrade." },
  { q: "What counts as an AI request?", a: "A cloud rewrite, a memory answer, a Smart Paste language transform, a meeting summary or an action plan. Clean-up, local transforms, search and on-device transcription don't count." },
  { q: "What happens if I run out?", a: "Cloud features pause until your next period; on-device features keep working. Nothing is charged automatically, and you can see usage at all times." },
  { q: "Can I cancel any time?", a: "Yes, from Plan & usage in the app. You keep Pro until the end of the period you paid for." },
  { q: "Is there a yearly or lifetime plan?", a: "Yes. Pro yearly is $180 ($15/month). Founding Lifetime is $249 once, limited to the first 500 members, and includes every Pro capability with fair-use monthly cloud allowances (300 voice minutes, 1,500 AI requests). On-device features are unlimited." },
  { q: "Why does Lifetime have monthly allowances?", a: "Cloud AI costs us money every month. Fair-use allowances let us offer a one-time price sustainably instead of quietly degrading the product later." },
  { q: "Who handles payments?", a: "Dodo Payments, our merchant of record, which handles checkout, invoices and sales tax/VAT." },
];

export const metadata: Metadata = pageMetadata({ title: "Pricing — Free, Pro ($15–19/month) and Founding Lifetime", description: "ResolveX is free to start. Pro is $19/month or $15/month billed yearly, with 600 cloud minutes and every capability. Founding Lifetime: $249 once, limited to 500 members.", path: "/pricing", keywords: ["ResolveX pricing", "AI dictation pricing", "AI meeting notes price"] });

export default function PricingPage() {
  return (
    <>
      <JsonLd data={[softwareLd(), faqLd(pricingFaq)]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-14 md:px-8">
        <p className="label">Pricing</p>
        <h1 className="display mt-5 max-w-4xl text-[56px] md:text-[104px]"><SetType text="Simple. Honest. Yours." accent="Yours." now /></h1>
        <p className="mt-6 max-w-xl text-[18px] text-ink-2">Every capability on every paid plan. Clear monthly allowances shown in the app. No seats, no add-ons, no surprise bills.</p>
      </section>
      <section className="mx-auto max-w-[1240px] px-5 pb-16 md:px-8"><PricingPlans /></section>
      <section className="mx-auto max-w-[1240px] px-5 pb-24 md:px-8"><StackValue /></section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-24 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="display text-[44px]"><SetType text="Billing questions" /></h2>
          <FaqList items={pricingFaq} />
        </div>
      </section>
      <FinalCta />
    </>
  );
}
