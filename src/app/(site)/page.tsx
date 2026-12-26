import type { Metadata } from "next";
import { Hero } from "@/components/marketing/Hero";
import { Extras, Pillars } from "@/components/marketing/Pillars";
import { Faq, FinalCta, Pricing, Trust } from "@/components/marketing/Sections";
import { WorksWithColumn } from "@/components/marketing/WorksWith";
import { Everywhere, InCallHelp } from "@/components/marketing/Everywhere";
import { ConversationFlow } from "@/components/marketing/ConversationFlow";
import { DemoVideo } from "@/components/marketing/DemoVideo";
import { Testimonials } from "@/components/marketing/Testimonials";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqs } from "@/lib/marketing";
import { faqLd, organizationLd, pageMetadata, softwareLd, websiteLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "ResolveX: AI second brain for work. Dictation, meeting memory, email replies",
  absoluteTitle: true,
  description:
    "ResolveX is your AI second brain for work. It writes what you say, remembers every meeting without a bot, finds every reply you owe, books your next meeting and follows up. On Mac, Windows, iPhone, Android and the web. Free to start.",
  path: "/",
  keywords: ["second brain app", "AI dictation app", "AI meeting notes without bot", "bot-free AI notetaker", "personal AI memory", "AI work assistant", "voice to text Mac", "AI meeting assistant", "AI second brain", "Wispr Flow alternative", "Inbox Zero alternative", "Granola alternative", "Otter alternative", "Cluely alternative", "TwinMind alternative", "Fireflies alternative", "Fathom alternative", "tl;dv alternative"],
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={[organizationLd(), websiteLd(), softwareLd(), faqLd(faqs)]} />
      <Hero />
      <ConversationFlow />
      <Pillars />
      <DemoVideo />
      <InCallHelp />
      <Everywhere />
      <Extras />
      <WorksWithColumn />
      <Trust />
      <Testimonials />
      <Pricing />
      <Faq />
      <FinalCta />
    </>
  );
}
