"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import { OPEN_PRIVACY_SETTINGS, openPrivacySettings, privacyServerSnapshot, privacySnapshot, savePrivacyChoice, subscribePrivacy } from "@/lib/client/privacy";
import type { PrivacyChoice } from "@/lib/privacy";

export function PrivacySettingsButton({ className = "", children = "Privacy settings" }: { className?: string; children?: React.ReactNode }) {
  return <button type="button" onClick={openPrivacySettings} className={className}>{children}</button>;
}

export function PrivacyPreferences() {
  const choice = useSyncExternalStore(subscribePrivacy, privacySnapshot, privacyServerSnapshot);
  const [analytics, setAnalytics] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => {
      setAnalytics(privacySnapshot() === "analytics");
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    window.addEventListener(OPEN_PRIVACY_SETTINGS, open);
    return () => window.removeEventListener(OPEN_PRIVACY_SETTINGS, open);
  }, []);

  function save(next: PrivacyChoice) {
    savePrivacyChoice(next);
    dialog.current?.close();
    setAnnouncement(next === "analytics" ? "Privacy preferences saved. Analytics cookies allowed." : "Privacy preferences saved. Analytics cookies off.");
  }

  const button = "inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-[14px] font-medium transition-colors";

  return (
    <>
      {choice === "unselected" && (
        <section aria-label="Privacy choices" className="fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-[1120px] rounded-[24px] border border-line bg-paper p-5 text-ink shadow-[0_16px_64px_-16px_rgba(11,18,32,0.28)] sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
            <div className="flex min-w-0 flex-1 gap-3.5">
              <div className="hidden size-10 shrink-0 items-center justify-center rounded-2xl bg-signal-wash text-signal sm:flex"><ShieldCheck aria-hidden="true" className="size-5" /></div>
              <div>
                <h2 className="text-[23px] leading-tight font-semibold tracking-[-0.035em]">Your privacy, <span className="serif text-[26px] italic">your terms.</span></h2>
                <p className="mt-2 max-w-[620px] text-[14px] leading-relaxed text-ink-2">We measure basic traffic with Google Analytics and Microsoft Clarity without analytics cookies. You choose whether to allow cookies for more detailed insights.</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
                  <Link href="/privacy" className="underline decoration-line underline-offset-4 hover:text-ink">Privacy policy</Link>
                  <Link href="/cookie-policy" className="underline decoration-line underline-offset-4 hover:text-ink">Cookie policy</Link>
                </div>
              </div>
            </div>
            <div className="grid shrink-0 grid-cols-2 gap-2 lg:min-w-[300px]">
              <button type="button" onClick={() => save("essential")} className={`${button} bg-ink text-paper hover:bg-ink-2`}>Essential only</button>
              <button type="button" onClick={() => save("analytics")} className={`${button} bg-signal text-paper hover:bg-signal-ink`}>Allow analytics</button>
              <PrivacySettingsButton className="col-span-2 inline-flex min-h-9 items-center justify-center gap-2 rounded-full text-[13px] text-muted hover:text-ink"><SlidersHorizontal aria-hidden="true" className="size-3.5" /> Customize preferences</PrivacySettingsButton>
            </div>
          </div>
        </section>
      )}

      <dialog ref={dialog} aria-labelledby="privacy-title" aria-describedby="privacy-description" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }} className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[560px] overflow-y-auto rounded-[24px] border border-line bg-paper p-0 text-ink shadow-2xl backdrop:bg-night/45 backdrop:backdrop-blur-sm">
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-signal-wash text-signal"><ShieldCheck aria-hidden="true" className="size-5" /></div>
            <button type="button" aria-label="Close privacy settings" onClick={() => dialog.current?.close()} className="flex size-10 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-ink hover:text-ink"><X aria-hidden="true" className="size-4" /></button>
          </div>
          <h2 id="privacy-title" className="mt-5 text-[30px] font-semibold tracking-[-0.04em]">A little more <span className="serif text-[34px] italic">control.</span></h2>
          <p id="privacy-description" className="mt-2 text-[15px] leading-relaxed text-ink-2">Choose what you share in this browser. You can change your mind anytime from Privacy settings.</p>

          <div className="mt-6 divide-y divide-line rounded-2xl border border-line px-5">
            <div className="py-5">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[15px] font-medium">Essential storage</h3>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-paper-2 px-2.5 py-1 text-[12px] text-ink-2"><Check aria-hidden="true" className="size-3" /> Always on</span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">Keeps you signed in, protects recordings while they upload, and remembers these preferences.</p>
            </div>
            <div className="py-5">
              <div className="flex items-center justify-between gap-3">
                <h3 id="analytics-label" className="text-[15px] font-medium">Analytics cookies <span className="ml-1 text-[12px] font-normal text-muted">Optional</span></h3>
                <button type="button" role="switch" aria-checked={analytics} aria-labelledby="analytics-label" aria-describedby="analytics-description" onClick={() => setAnalytics(value => !value)} className={`inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${analytics ? "bg-signal" : "bg-line"}`}>
                  <span className={`size-5 rounded-full bg-paper shadow-sm transition-transform ${analytics ? "translate-x-5" : "translate-x-0"}`} />
                </button>
              </div>
              <p id="analytics-description" className="mt-2 text-[14px] leading-relaxed text-muted">Lets Google Analytics and Microsoft Clarity connect visits for more detailed usage insights. Also allows first-party product analytics in this browser. Off until you allow it.</p>
            </div>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-muted">Basic cookieless traffic measurement continues with Essential only. Public pages may be analysed with Clarity heatmaps and session replays. Sign-in and private workspace pages are excluded. Advertising storage stays off.</p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => save("essential")} className={`${button} border border-line hover:border-ink`}>Essential only</button>
            <button type="button" onClick={() => save(analytics ? "analytics" : "essential")} className={`${button} bg-ink text-paper hover:bg-ink-2`}>Save preferences</button>
          </div>
          <div className="mt-4 flex justify-center gap-5 text-[13px] text-muted">
            <Link href="/privacy" onClick={() => dialog.current?.close()} className="underline decoration-line underline-offset-4 hover:text-ink">Privacy policy</Link>
            <Link href="/cookie-policy" onClick={() => dialog.current?.close()} className="underline decoration-line underline-offset-4 hover:text-ink">Cookie policy</Link>
          </div>
        </div>
      </dialog>
      <p role="status" aria-live="polite" className="sr-only">{announcement}</p>
    </>
  );
}
