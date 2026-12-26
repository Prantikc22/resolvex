import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "About", description: "ResolveX is an AI second brain for work, built by Resolutex. It is a personal productivity app, not customer support software.", path: "/about" });

export default function AboutPage() {
  return (
    <LegalPage title="About ResolveX" updated="November 30, 2026">
      <p className="text-[26px] leading-snug font-semibold tracking-[-0.03em] text-ink">Most work isn&apos;t typing. It&apos;s remembering what was said, and doing what you said you would.</p>
      <p>ResolveX is built by Resolutex. We&apos;re making a work assistant that listens when you ask it to, remembers what matters with its sources attached, and follows through — without pretending, without watching you, and without acting behind your back.</p>
      <p>ResolveX is an AI second brain for work: dictation, meeting notes, memory and email follow-up in one app. An earlier product called ResolveX did customer support. We retired it in late 2026, and today&apos;s ResolveX is a new app for your own work.</p>
      <p>We build for people whose days are conversations: founders, consultants, managers, freelancers. If you have feedback, we read every message at hello@resolutex.com.</p>
    </LegalPage>
  );
}
