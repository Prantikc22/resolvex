import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/LegalPage";
import { LocalFirst } from "@/components/marketing/Sections";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Privacy & security", description: "How ResolveX handles your voice, meetings, screen context and connected accounts: what runs on your device, what runs in the cloud, and the controls you have.", path: "/security" });

export default function SecurityPage() {
  return (
    <>
    <LegalPage title="Privacy & security" updated="November 30, 2026">
      <p>ResolveX handles some of the most sensitive material in your working life: your voice, your meetings and what&apos;s on your screen. This page explains plainly what we do with it. Where something isn&apos;t in place yet, we say so.</p>
      <h2>Nothing is captured in the background</h2>
      <ul>
        <li>Dictation listens only while you hold (or toggle) the shortcut, with a visible indicator.</li>
        <li>Meetings record only after you press Record and confirm participants have been informed. A red indicator stays on until you stop.</li>
        <li>Screen context is a single snapshot taken when you click Share, or text you select. There is no continuous screen monitoring, and ResolveX is not designed to hide from screen sharing or proctoring tools.</li>
        <li>The Mac app does not read password fields or secure input, and Smart Paste reads the clipboard only when you press its shortcut.</li>
      </ul>
      <h2>What runs on your device</h2>
      <ul>
        <li>Dictation clean-up: filler words, spoken punctuation, “scratch that” corrections, personal vocabulary.</li>
        <li>Smart Paste structural transforms (tables, lists, CSV, JSON, case).</li>
        <li>Date and time interpretation in your time zone.</li>
        <li>Speech recognition, if you choose on-device mode (an open-source Whisper model).</li>
        <li>Clipboard history in the Mac app, cleared when you quit.</li>
      </ul>
      <h2>What runs in the cloud</h2>
      <ul>
        <li><strong>Storage</strong> — captures, transcripts, memories, tasks and settings are stored in Supabase (PostgreSQL), encrypted at rest and in transit, with row-level security isolating every workspace.</li>
        <li><strong>AI processing</strong> — when you use cloud transcription, styles, summaries, answers or screen questions, the relevant audio or text is sent to model providers through OpenRouter. We send no names or email addresses as identifiers with these requests.</li>
        <li><strong>Connected apps</strong> — OAuth connections to Gmail, Google Calendar, Outlook, Slack and Todoist are held by our integration provider, Composio. ResolveX stores only connection metadata.</li>
        <li><strong>Payments</strong> — handled by Dodo Payments. We never see your card details.</li>
      </ul>
      <h2>Actions require approval</h2>
      <p>Anything that leaves ResolveX — sending an email, creating an event, posting a message — runs only after you approve that specific step. Each approved action runs at most once and its outcome, including failures, is recorded.</p>
      <h2>Your controls</h2>
      <ul>
        <li>Choose whether meeting audio is kept (default: deleted after transcription) and for how long.</li>
        <li>Turn off dictation history; choose whether inferred memories are suggested, saved or not created at all.</li>
        <li>Delete any capture, memory or task; exclude a capture from answers; export everything as JSON.</li>
        <li>Sign out desktop devices and disconnect apps at any time; delete your account and personal workspace.</li>
      </ul>
      <h2>What we don&apos;t claim</h2>
      <p>ResolveX does not currently hold SOC 2, ISO 27001 or HIPAA certifications, and is not intended for regulated health or payment data. Please don&apos;t use it for recordings you aren&apos;t permitted to make.</p>
      <h2>Reporting a vulnerability</h2>
      <p>Email security@resolutex.com. We&apos;ll acknowledge within three business days.</p>
    </LegalPage>
    <LocalFirst />
    </>
  );
}
