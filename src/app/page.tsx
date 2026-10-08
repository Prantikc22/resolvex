import type { Metadata } from "next";
import { MarketingV2 } from "@/components/marketing/MarketingV2";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  organizationLd,
  pageMetadata,
  siteName,
  siteUrl,
  softwareLd,
} from "@/lib/seo";

// Custom help-center domains are rewritten to /hc-domain by the proxy, so the
// homepage is fully static.
export const metadata: Metadata = pageMetadata({
  title:
    "ResolveX — AI Customer Service Software & AI Employees for Support and Sales",
  absoluteTitle: true,
  description:
    "AI employees that answer every customer and follow up every lead across chat, email and phone — with a shared inbox, help center and sales CRM. From $15 per seat. 7-day free trial.",
  path: "/",
  keywords: [
    "AI customer service software",
    "AI customer support",
    "AI helpdesk",
    "AI employees",
    "AI phone agent",
    "AI chatbot for website",
    "Intercom alternative",
    "Zendesk alternative",
  ],
});

export default function HomePage() {
  return (
    <>
      <JsonLd
        data={[
          organizationLd,
          softwareLd,
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": `${siteUrl}/#website`,
            name: siteName,
            url: siteUrl,
            publisher: { "@id": `${siteUrl}/#organization` },
          },
        ]}
      />
      <MarketingV2 />
    </>
  );
}
