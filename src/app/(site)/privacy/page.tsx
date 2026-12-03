import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Privacy policy", description: "What personal data ResolveX collects, why, who processes it, how long it's kept and your rights.", path: "/privacy" });

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="December 3, 2026">
      <p>This policy explains how Resolutex (“we”) processes personal data when you use ResolveX — the website, web app and desktop apps. For a plain-language overview see <Link href="/security">Privacy & security</Link>.</p>
      <h2>Data we process</h2>
      <ul>
        <li><strong>Account data</strong>: name, email, password hash (held by our authentication provider), time zone and preferences.</li>
        <li><strong>Content you capture</strong>: audio you choose to transcribe, transcripts, notes, documents, screen snapshots or selected text you share, and the summaries, memories and tasks derived from them.</li>
        <li><strong>Connected-app data</strong>: only what an approved action needs (for example the email you approve sending).</li>
        <li><strong>Usage and billing</strong>: usage counts per feature, provider costs, subscription status. Payment details are handled by Dodo Payments.</li>
        <li><strong>Product analytics</strong>: first-party events such as “dictation completed”, without the content itself. Optional browser product analytics run only when you allow them through Privacy settings.</li>
        <li><strong>Website measurement</strong>: Google Analytics (through Google Tag Manager) and Microsoft Clarity measure visits to public pages, including page, browser, device and interaction information. Both load from the start with analytics storage denied unless you allow analytics cookies. Clarity may provide public-page heatmaps and session replays. Sign-in and private workspace pages are excluded.</li>
      </ul>
      <h2>Why</h2>
      <p>To provide the service you asked for (contract), keep it secure and reliable and improve it (legitimate interests), and meet legal obligations such as tax records. We do not sell personal data or use your content to train AI models.</p>
      <p>Optional browser product analytics are based on your choice. You can turn them off at any time using Privacy settings in the footer. This does not turn off the essential usage, billing or security records needed to provide the service.</p>
      <p>Basic cookieless website measurement continues with Essential only. Allowing analytics cookies enables more detailed insights across visits. Advertising storage remains denied.</p>
      <h2>Processors</h2>
      <ul>
        <li>Supabase — database, authentication and file storage.</li>
        <li>OpenRouter and the model providers it routes to — transcription and AI processing of content you submit.</li>
        <li>Composio — OAuth connections and execution of approved actions in connected apps.</li>
        <li>Dodo Payments — checkout, billing and tax as merchant of record.</li>
        <li>Resend — transactional email such as reminders.</li>
        <li>Vercel — hosting.</li>
        <li>Cloudflare — delivery of desktop app installers.</li>
        <li>Google — Google Analytics and Tag Manager for public website measurement.</li>
        <li>Microsoft — Clarity for public website measurement, heatmaps and session replays.</li>
      </ul>
      <h2>Retention</h2>
      <p>Content is kept until you delete it or your account. Meeting audio is deleted after transcription unless you choose a retention period. Billing records are kept as long as tax law requires.</p>
      <h2>Recording other people</h2>
      <p>You are responsible for informing meeting participants and obtaining consent where the law requires it. ResolveX asks you to confirm this before every meeting recording.</p>
      <h2>Your rights</h2>
      <p>You can access, export, correct and delete your data in the app, and delete your account in Settings. You may also contact privacy@resolutex.com, and complain to your local data protection authority.</p>
      <h2>International transfers</h2>
      <p>Our processors may process data outside your country under appropriate safeguards such as standard contractual clauses.</p>
      <h2>Contact</h2>
      <p>Resolutex — privacy@resolutex.com</p>
    </LegalPage>
  );
}
