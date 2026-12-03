import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/seo";
import { PrivacySettingsButton } from "@/components/privacy/PrivacyPreferences";

export const metadata: Metadata = pageMetadata({ title: "Cookie policy", description: "The cookies ResolveX uses.", path: "/cookie-policy" });

export default function CookiePage() {
  return (
    <LegalPage title="Cookie policy" updated="December 3, 2026">
      <p>ResolveX uses essential cookies and browser storage to provide the service:</p>
      <ul>
        <li><strong>Authentication cookies</strong> (sb-*) keep you signed in.</li>
        <li><strong>IndexedDB</strong> holds recording pieces that haven&apos;t finished uploading, so they aren&apos;t lost.</li>
        <li><strong>Model cache</strong> stores the on-device speech model if you enable on-device transcription.</li>
        <li><strong>Privacy preference</strong> (rx_privacy) remembers your choice in this browser for 180 days. It does not contain an identifier or your account details.</li>
      </ul>
      <h2>Website measurement</h2>
      <p>Google Analytics, loaded through Google Tag Manager, and Microsoft Clarity load on public website pages from the start. With Essential only, analytics storage is denied and these services use their cookieless measurement modes. They may still receive page, device, browser and interaction information to measure traffic. Clarity provides heatmaps and session replays on public pages. Sign-in and private workspace pages are excluded.</p>
      <p>If you allow analytics cookies, Google Analytics may set _ga and _ga_* cookies, and Clarity may set _clck and _clsk cookies, to connect activity across visits and provide more detailed insights. Advertising storage remains denied. First-party browser product analytics are also optional and run only after you allow analytics.</p>
      <p>Essential usage counts, billing and security records remain necessary to operate the service. Choosing Essential only stops optional browser product analytics, tells Google and Microsoft to deny analytics storage, and removes their accessible first-party analytics cookies. Basic cookieless website measurement continues.</p>
      <h2>Your choice</h2>
      <p>You can allow or turn off analytics cookies at any time using Privacy settings in the footer. Your choice applies to this browser; clearing cookies removes the saved preference. If storage is blocked, your choice can only be remembered for the current page session.</p>
      <PrivacySettingsButton className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-paper hover:bg-ink-2" />
    </LegalPage>
  );
}
