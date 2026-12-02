import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Refund policy", description: "Refunds and cancellations for ResolveX Pro.", path: "/refund-policy" });

export default function RefundPage() {
  return (
    <LegalPage title="Refund policy" updated="November 30, 2026">
      <p>ResolveX is free to try without a card, so you can evaluate it before paying.</p>
      <h2>Cancellation</h2>
      <p>Cancel Pro any time from Plan & usage. You keep Pro until the end of the current billing period and won&apos;t be charged again.</p>
      <h2>Refunds</h2>
      <p>If you were charged in error, or ResolveX didn&apos;t work for you in your first 14 days of Pro, email billing@resolutex.com and we&apos;ll refund that payment in full. Refunds are processed by Dodo Payments to the original payment method.</p>
      <h2>Delivery</h2>
      <p>ResolveX is software delivered online. Access to Pro features is granted as soon as your payment is confirmed.</p>
    </LegalPage>
  );
}
