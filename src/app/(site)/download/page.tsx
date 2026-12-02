import type { Metadata } from "next";
import Link from "next/link";
import { Globe } from "lucide-react";
import { AndroidLogo, AppleLogo, WindowsLogo } from "@/components/brand/PlatformLogos";
import { SetType } from "@/components/marketing/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Download ResolveX for Mac, Windows, iPhone and Android",
  description: "Download ResolveX: the Mac and Windows apps for dictation in any app, Smart Paste and bot-free meeting recording; the iPhone and Android apps for recording, memory and follow-ups; or use the web app on any device.",
  path: "/download",
  keywords: ["ResolveX download", "AI dictation app for Mac", "AI dictation app for Windows", "AI meeting notes app iPhone", "AI meeting notes app Android"],
});

const MAC_STEPS = [
  ["Install", "Open the .dmg and drag ResolveX to Applications."],
  ["Sign in", "Click Sign in — your browser opens and you approve this device. No password is typed into the app."],
  ["Allow access", "Microphone, and Accessibility so it can paste at your cursor. Screen & System Audio only if you want meeting audio or screen help."],
  ["Hold Right ⌥ and talk", "Change keys anytime in Settings."],
];

const WIN_STEPS = [
  ["Install", "Run ResolveX-Setup.exe. If Windows says “Windows protected your PC”, click More info → Run anyway."],
  ["Sign in", "Approve this PC in your browser — no password in the app."],
  ["Hold Right Alt and talk", "Text is pasted where your cursor is, in any app."],
];

function Cta({ href, label, soon, icon }: { href?: string; label: string; soon?: string; icon?: React.ReactNode }) {
  return href ? (
    <a href={href} className="mt-6 inline-flex items-center gap-2.5 self-start rounded-full bg-signal px-6 py-3 text-[15px] font-medium text-white transition-transform hover:-translate-y-0.5">{icon}{label}</a>
  ) : (
    <p className="mt-6 self-start rounded-full border border-current/20 px-4 py-2 text-[13.5px] opacity-70">{soon ?? "Available at launch"}</p>
  );
}

export default function DownloadPage() {
  const mac = process.env.NEXT_PUBLIC_MAC_DOWNLOAD_URL;
  const macIntel = process.env.NEXT_PUBLIC_MAC_INTEL_DOWNLOAD_URL;
  const win = process.env.NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL;
  const ios = process.env.NEXT_PUBLIC_IOS_APP_URL;
  const android = process.env.NEXT_PUBLIC_ANDROID_APP_URL;
  return (
    <>
      <JsonLd data={[breadcrumbLd([["Download", "/download"]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-28 md:px-8">
        <p className="label">Download</p>
        <h1 className="display mt-5 max-w-4xl text-[52px] md:text-[96px]"><SetType text="One memory. Every device." italic={["Every", "device."]} /></h1>
        <p className="mt-6 max-w-2xl text-[18px] leading-relaxed text-ink-2">Your Mac, Windows PC and the web share the same memory today; the iPhone and Android apps are coming soon.</p>

        <div className="mt-14 grid gap-4 [&>*]:min-w-0 lg:grid-cols-2">
          <div id="mac" className="surface-night flex scroll-mt-28 flex-col rounded-[24px] p-8 text-paper">
            <AppleLogo className="size-8" />
            <p className="mt-6 text-[26px] font-semibold tracking-[-0.03em]">ResolveX for Mac</p>
            <p className="mt-1 text-[14.5px] text-[#9aa7bd]">macOS 12 or later · Apple silicon and Intel · notarized by Apple</p>
            <Cta href={mac} label="Download for Mac (.dmg)" icon={<AppleLogo className="size-[18px]" />} />
            {mac && macIntel && (
              <p className="mt-3 text-[13.5px] text-[#9aa7bd]">
                That&apos;s for Apple silicon (M1 and later). On an Intel Mac? <a href={macIntel} className="text-paper underline underline-offset-2">Download the Intel version</a>.
              </p>
            )}
            <ol className="mt-8 grid gap-5 border-t border-white/10 pt-6 sm:grid-cols-2">
              {MAC_STEPS.map(([t, b], i) => (
                <li key={t}>
                  <p className="text-[12px] text-signal tabular-nums">0{i + 1}</p>
                  <p className="mt-1 text-[15.5px] font-medium">{t}</p>
                  <p className="mt-1 text-[13.5px] text-[#9aa7bd]">{b}</p>
                </li>
              ))}
            </ol>
          </div>

          <div id="windows" className="surface-night flex scroll-mt-28 flex-col rounded-[24px] p-8 text-paper">
            <WindowsLogo className="size-7 text-[#3b8cff]" />
            <p className="mt-6 text-[26px] font-semibold tracking-[-0.03em]">ResolveX for Windows</p>
            <p className="mt-1 text-[14.5px] text-[#9aa7bd]">Windows 10 and 11 · 64-bit installer (.exe)</p>
            <Cta href={win} label="Download for Windows (.exe)" icon={<WindowsLogo className="size-4" />} />
            <ol className="mt-8 grid gap-5 border-t border-white/10 pt-6 sm:grid-cols-3">
              {WIN_STEPS.map(([t, b], i) => (
                <li key={t}>
                  <p className="text-[12px] text-signal tabular-nums">0{i + 1}</p>
                  <p className="mt-1 text-[15.5px] font-medium">{t}</p>
                  <p className="mt-1 text-[13.5px] text-[#9aa7bd]">{b}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-4 grid gap-4 [&>*]:min-w-0 md:grid-cols-3">
          <div id="iphone" className="card-lift flex scroll-mt-28 flex-col rounded-[24px] p-7">
            <AppleLogo className="size-6" />
            <p className="mt-5 text-[21px] font-semibold tracking-[-0.02em]">iPhone</p>
            <p className="mt-2 text-[14.5px] text-ink-2">Record meetings and voice notes, ask your memory, approve follow-ups and get reminders. iOS 17+.</p>
            <Cta href={ios} label="Download on the App Store" icon={<AppleLogo className="size-[18px]" />} soon="Coming soon · in App Store review" />
          </div>
          <div id="android" className="card-lift flex scroll-mt-28 flex-col rounded-[24px] p-7">
            <AndroidLogo className="size-7 text-[#34a853]" />
            <p className="mt-5 text-[21px] font-semibold tracking-[-0.02em]">Android</p>
            <p className="mt-2 text-[14.5px] text-ink-2">The full ResolveX app — record, ask, memory, tasks and approvals — on Android 7 and later.</p>
            <Cta href={android} label="Get it on Google Play" icon={<AndroidLogo className="size-[18px]" />} soon="Coming soon · in Google Play review" />
          </div>
          <div className="card-lift flex flex-col rounded-[24px] p-7">
            <Globe className="size-6" />
            <p className="mt-5 text-[21px] font-semibold tracking-[-0.02em]">Web</p>
            <p className="mt-2 text-[14.5px] text-ink-2">Meetings, memory, Ask, tasks, a dictation pad and Smart Paste — in any modern browser, on any device.</p>
            <Link href="/signup" className="mt-6 inline-block self-start rounded-full border border-ink px-6 py-3 text-[15px] font-medium transition-colors hover:bg-ink hover:text-paper">Open the web app</Link>
          </div>
        </div>
      </section>
    </>
  );
}
