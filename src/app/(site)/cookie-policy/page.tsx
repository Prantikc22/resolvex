import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Cookie policy", description: "The cookies ResolveX uses.", path: "/cookie-policy" });

export default function CookiePage() {
  return (
    <LegalPage title="Cookie policy" updated="November 30, 2026">
      <p>ResolveX uses only strictly necessary cookies and browser storage:</p>
      <ul>
        <li><strong>Authentication cookies</strong> (sb-*) keep you signed in.</li>
        <li><strong>IndexedDB</strong> holds recording pieces that haven&apos;t finished uploading, so they aren&apos;t lost.</li>
        <li><strong>Model cache</strong> stores the on-device speech model if you enable on-device transcription.</li>
      </ul>
      <p>We don&apos;t use advertising or third-party tracking cookies. Product analytics are first-party and don&apos;t use cookies.</p>
    </LegalPage>
  );
}
