import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/LegalPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Delete your ResolveX account or data",
  description: "How to delete your ResolveX account, or individual recordings, notes and tasks, from the iPhone, Android, desktop or web app, and what is deleted.",
  path: "/delete-account",
});

export default function DeleteAccountPage() {
  return (
    <LegalPage title="Delete your ResolveX account or data" updated="December 2, 2026">
      <p>
        ResolveX (by Resolutex) lets you delete individual items or your whole account yourself, at any time, from any device. You do not need to contact us.
      </p>

      <h2>Delete your whole account</h2>
      <p><strong>On iPhone:</strong></p>
      <ol>
        <li>Open ResolveX and go to the <strong>Today</strong> tab.</li>
        <li>Tap the ResolveX logo button at the top right.</li>
        <li>Tap <strong>Delete account…</strong> and confirm.</li>
      </ol>
      <p><strong>On Android, the web app (getresolvex.com/app) or the Mac and Windows apps:</strong></p>
      <ol>
        <li>Sign in and open <strong>Settings</strong>.</li>
        <li>Scroll to <strong>Delete account</strong>.</li>
        <li>Type <strong>DELETE</strong> to confirm and press <strong>Delete account</strong>.</li>
      </ol>
      <p>
        Can&apos;t sign in? Email <a href="mailto:privacy@resolutex.com?subject=Delete%20my%20ResolveX%20account">privacy@resolutex.com</a> from the address on your account and we will delete it within 30 days.
      </p>

      <h2>What is deleted</h2>
      <ul>
        <li>Your profile (name, email, sign-in) and workspace.</li>
        <li>All recordings and audio files, transcripts, voice notes, dictations, summaries, memories, tasks, reminders and drafts.</li>
        <li>Connections to other apps (for example Gmail or Slack) and any tokens held for them.</li>
      </ul>
      <p>Deletion is immediate and permanent. Backups that may contain your data are overwritten within 30 days.</p>

      <h2>What is kept</h2>
      <ul>
        <li>Billing and tax records for paid plans, kept by us and Dodo Payments for as long as tax law requires (typically up to 7 years). They contain no recordings or notes.</li>
      </ul>

      <h2>Delete some data without deleting your account</h2>
      <ul>
        <li><strong>A recording, voice note or meeting:</strong> open it in Memory and choose Delete.</li>
        <li><strong>A task or reminder:</strong> dismiss or delete it in Tasks.</li>
        <li><strong>Keep a capture but hide it from answers:</strong> turn off &ldquo;Include in memory&rdquo; on that capture.</li>
        <li><strong>Everything at once:</strong> Settings → Export your data first if you want a copy, then delete your account.</li>
      </ul>

      <p>
        More detail: <Link href="/privacy">Privacy policy</Link> · <Link href="/security">Privacy &amp; security</Link>
      </p>
    </LegalPage>
  );
}
