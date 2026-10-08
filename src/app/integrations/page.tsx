import type { Metadata } from "next";
import { HubPage } from "@/components/marketing/HubPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { integrationLogo, integrations } from "@/lib/seo-pages/integrations";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Integrations — Connect 40+ Apps to Your AI Employees",
  description:
    "Connect Gmail, Slack, Shopify, Stripe, HubSpot, Salesforce, Notion, Jira and 30+ more apps so ResolveX AI employees can do real work — with approvals and audit logs.",
  path: "/integrations",
});

export default function Page() {
  const categories = [...new Set(integrations.map((item) => item.category))];
  return (
    <>
      <JsonLd data={breadcrumbLd([["Integrations", "/integrations"]])} />
      <HubPage
        eyebrow="Integrations"
        title="40+ apps. One AI workforce."
        copy="Connect the tools you already use with secure OAuth. Choose exactly what each AI employee may do, and require approval for anything sensitive."
        groups={categories.map((category) => ({
          title: category,
          items: integrations
            .filter((item) => item.category === category)
            .map((item) => ({
              label: item.name,
              copy: item.why,
              href: `/integrations/${item.slug}`,
              logo: integrationLogo(item),
            })),
        }))}
      />
    </>
  );
}
