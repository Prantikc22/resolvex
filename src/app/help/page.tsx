import { HelpCenter } from "@/components/help/HelpCenter";
import { ResourcePage } from "@/components/marketing/ResourcePage";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Help Center — Setup, Billing, AI and Voice Guides",
  description:
    "Step-by-step ResolveX guides: install the messenger, train Arlo, set up voice and phone agents, connect integrations and manage billing.",
  path: "/help",
});

export default function HelpPage() {
  return (
    <ResourcePage
      eyebrow="ResolveX help center"
      title="Answers before a ticket exists."
      copy="Search practical setup guidance, billing rules, Arlo controls, and channel configuration. Every answer is public, specific, and available without opening a ticket."
    >
      <HelpCenter />
    </ResourcePage>
  );
}
