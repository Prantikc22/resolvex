import type { Metadata } from "next";
import { HubPage } from "@/components/marketing/HubPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { categoryLabels, competitors } from "@/lib/competitors";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title:
    "Software Alternatives — Help Desks, Live Chat, AI Agents & CRMs (2026)",
  absoluteTitle: true,
  description:
    "Honest guides to the best alternatives for Intercom, Zendesk, Freshdesk, Gorgias, Tidio, HubSpot, Vapi and more — compared on pricing model, AI, voice and migration.",
  path: "/alternatives",
});

export default function Page() {
  const categories = Object.keys(categoryLabels) as Array<
    keyof typeof categoryLabels
  >;
  return (
    <>
      <JsonLd data={breadcrumbLd([["Alternatives", "/alternatives"]])} />
      <HubPage
        eyebrow="Alternatives"
        title="Find the right alternative."
        copy="Honest shortlists for the most popular support, chat, AI agent, CRM and voice tools — including when you should stay where you are."
        groups={categories.map((category) => ({
          title: categoryLabels[category],
          items: competitors
            .filter((item) => item.category === category)
            .map((item) => ({
              label: `${item.name} alternatives`,
              copy: item.summary,
              href: `/alternatives/${item.slug}`,
            })),
        }))}
      />
    </>
  );
}
