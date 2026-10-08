import type { Metadata } from "next";
import { HubPage } from "@/components/marketing/HubPage";
import { JsonLd } from "@/components/seo/JsonLd";
import { features } from "@/lib/seo-pages/features";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Features — AI Agents, Chat, Voice, Help Center & CRM",
  description:
    "Everything in ResolveX: AI customer service agents, website chatbot, AI phone and voice agents, AI receptionist, shared inbox, help center and sales CRM — in one $15 seat.",
  path: "/features",
});

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbLd([["Features", "/features"]])} />
      <HubPage
        eyebrow="Features"
        title="Everything your customers need. One seat."
        copy="AI employees, every channel, a help center and a sales CRM — included in every $15 agent seat. Pick a feature to see how it works."
        groups={[
          {
            title: "AI employees",
            items: features
              .filter((item) =>
                [
                  "ai-customer-service-agent",
                  "ai-employees",
                  "ai-sales-agent",
                  "ai-receptionist",
                  "customer-service-automation",
                ].includes(item.slug),
              )
              .map((item) => ({
                label: item.name,
                copy: item.description,
                href: `/features/${item.slug}`,
              })),
          },
          {
            title: "Channels",
            items: features
              .filter((item) =>
                [
                  "ai-chatbot-for-website",
                  "live-chat-software",
                  "ai-voice-agent-for-website",
                  "ai-phone-agent",
                  "shared-inbox",
                ].includes(item.slug),
              )
              .map((item) => ({
                label: item.name,
                copy: item.description,
                href: `/features/${item.slug}`,
              })),
          },
          {
            title: "Knowledge & revenue",
            items: features
              .filter((item) =>
                ["help-center-software", "sales-crm"].includes(item.slug),
              )
              .map((item) => ({
                label: item.name,
                copy: item.description,
                href: `/features/${item.slug}`,
              }))
              .concat({
                label: "Integrations",
                copy: "40+ apps your AI employees can work in, with approvals.",
                href: "/integrations",
              }),
          },
        ]}
      />
    </>
  );
}
