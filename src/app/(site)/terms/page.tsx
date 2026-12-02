import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Terms of service", description: "The terms for using ResolveX.", path: "/terms" });

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service" updated="November 30, 2026">
      <p>These terms govern your use of ResolveX, provided by Resolutex. By creating an account you agree to them.</p>
      <h2>The service</h2>
      <p>ResolveX provides dictation, capture and transcription, memory and search, contextual assistance and approved actions in connected apps. Features may change; we&apos;ll give notice of material changes to paid features.</p>
      <h2>Your content</h2>
      <p>You own what you capture. You grant us the limited rights needed to store and process it to provide the service. You are responsible for having the right to record and process it, including obtaining consent from meeting participants where required.</p>
      <h2>AI output</h2>
      <p>Transcripts, summaries, answers and drafts are generated automatically and can be wrong. Review them before relying on them or sending them. ResolveX executes external actions only after your approval, and you are responsible for what you approve.</p>
      <h2>Plans, limits and billing</h2>
      <p>The free plan and Pro plan include the monthly allowances shown on the pricing page. Allowances reset each period and don&apos;t roll over. Pro renews monthly until cancelled; cancellation takes effect at the end of the paid period. Payments are processed by Dodo Payments as merchant of record.</p>
      <h2>Acceptable use</h2>
      <p>Don&apos;t use ResolveX to record people covertly, to break the law, to cheat in assessments or interviews, or as described in our acceptable use policy.</p>
      <h2>Termination</h2>
      <p>You can delete your account at any time. We may suspend accounts that breach these terms.</p>
      <h2>Liability</h2>
      <p>The service is provided “as is”. To the extent permitted by law, our liability is limited to the amount you paid us in the 12 months before the claim.</p>
      <h2>Contact</h2>
      <p>legal@resolutex.com</p>
    </LegalPage>
  );
}
