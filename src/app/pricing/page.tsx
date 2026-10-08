import type { Metadata } from "next";
import { PricingPage } from "@/components/marketing/PricingPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { pricingFaq } from "@/lib/pricing-faq";
import { breadcrumbLd, faqLd, pageMetadata, softwareLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pricing — $15 per Agent, 50 AI Resolutions Included",
  description:
    "ResolveX costs $15 per agent seat per month ($144/year), includes 50 AI resolutions, then $0.39 per completed resolution. Voice from $0.19/min. 7-day free trial.",
  path: "/pricing",
});

export default function Page() {
  return (
    <>
      <JsonLd
        data={[
          softwareLd,
          faqLd(pricingFaq),
          breadcrumbLd([["Pricing", "/pricing"]]),
        ]}
      />
      <PricingPage />
    </>
  );
}
