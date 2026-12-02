import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Acceptable use policy", description: "What ResolveX may not be used for.", path: "/acceptable-use" });

export default function AupPage() {
  return (
    <LegalPage title="Acceptable use" updated="November 30, 2026">
      <p>You may not use ResolveX to:</p>
      <ul>
        <li>Record conversations without the knowledge or legally required consent of participants.</li>
        <li>Monitor another person&apos;s screen, device or communications without authorisation.</li>
        <li>Gain an unfair advantage in exams, assessments, interviews or proctored settings.</li>
        <li>Send spam, harassment or unlawful content through connected apps.</li>
        <li>Process special-category health or payment-card data.</li>
        <li>Probe, overload or circumvent the service&apos;s limits or security.</li>
      </ul>
      <p>We may suspend accounts that violate this policy. Report abuse to abuse@resolutex.com.</p>
    </LegalPage>
  );
}
