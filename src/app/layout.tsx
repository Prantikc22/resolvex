import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader, Outfit } from "next/font/google";
import { Toaster } from "sonner";
import { PrivacyPreferences } from "@/components/privacy/PrivacyPreferences";
import { WebsiteAnalytics } from "@/components/privacy/WebsiteAnalytics";
import Script from "next/script";
import { WEBSITE_ANALYTICS_BOOTSTRAP } from "@/lib/website-analytics";
import { siteUrl } from "@/lib/seo";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["500", "600"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ResolveX — Speak it. Remember it. Get it done.",
    template: "%s | ResolveX",
  },
  description:
    "ResolveX is a voice-first AI work assistant for Mac: dictate into any app, remember every meeting and decision, ask about what's on your screen, and turn it all into approved follow-ups.",
  applicationName: "ResolveX",
  creator: "Resolutex",
  publisher: "Resolutex",
  category: "Productivity",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg" },
  formatDetection: { telephone: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} ${outfit.variable}`}>
      <head><Script id="website-analytics" strategy="beforeInteractive">{WEBSITE_ANALYTICS_BOOTSTRAP}</Script></head>
      <body className="min-h-dvh bg-paper text-ink">
        {children}
        <WebsiteAnalytics />
        <PrivacyPreferences />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#0b1220",
              color: "#ffffff",
              border: "1px solid #1f2a44",
              borderRadius: 12,
              fontFamily: "var(--font-geist-sans)",
            },
          }}
        />
      </body>
    </html>
  );
}
