"use client";

import { useSyncExternalStore } from "react";
import { AndroidLogo, AppleLogo, WindowsLogo } from "@/components/brand/PlatformLogos";
import { ANDROID_APP_URL, IOS_APP_URL } from "@/lib/storeLinks";

type Platform = "mac" | "windows" | "ios" | "android" | "phone";

const noSubscribe = () => () => {};
function detectPlatform(): Platform | null {
  const ua = navigator.userAgent;
  const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1; // iPadOS reports itself as a Mac
  if (/iPhone|iPad|iPod/.test(ua) || touchMac) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (window.matchMedia("(max-width: 767px)").matches) return "phone";
  if (/Macintosh|Mac OS X/.test(ua)) return "mac";
  if (/Windows/.test(ua)) return "windows";
  return null;
}

/** Points straight at the right app for the visitor's device; unknown devices get the downloads page. */
export function DownloadButton() {
  const os = useSyncExternalStore(noSubscribe, detectPlatform, () => null);
  const win = process.env.NEXT_PUBLIC_WINDOWS_DOWNLOAD_URL;
  const btn: Record<Platform, { href: string; label: string; Logo: typeof AppleLogo | null; size: string }> = {
    ios: { href: IOS_APP_URL, label: "Get it on the App Store", Logo: AppleLogo, size: "size-[18px]" },
    android: { href: ANDROID_APP_URL, label: "Get it on Google Play", Logo: AndroidLogo, size: "size-[18px]" },
    phone: { href: "/download#iphone", label: "Get the phone app", Logo: null, size: "" },
    mac: { href: "/download#mac", label: "Download for Mac", Logo: AppleLogo, size: "size-[18px]" },
    windows: { href: win ?? "/download#windows", label: "Download for Windows", Logo: WindowsLogo, size: "size-4" },
  };
  const b = os ? btn[os] : { href: "/download", label: "Download the app", Logo: null, size: "" };
  return (
    <a href={b.href} className="inline-flex items-center justify-center gap-2.5 rounded-full border border-ink px-7 py-4 text-center text-[16px] font-medium transition-colors hover:bg-ink hover:text-paper">
      {b.Logo && <b.Logo className={b.size} />}
      {b.label}
    </a>
  );
}
