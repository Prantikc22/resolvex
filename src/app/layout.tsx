import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Toaster } from "sonner";
import { CookieConsent } from "@/components/legal/CookieConsent";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.getresolvex.com"),
  title: {
    default: "ResolveX - AI employees for customer support and sales",
    template: "%s | ResolveX",
  },
  description:
    "AI employees that answer every customer and follow up every lead across chat, email and phone — with a shared inbox, help center and sales CRM.",
  creator: "ResoluteX",
  publisher: "ResoluteX",
  applicationName: "ResolveX",
  category: "Customer support software",
  keywords: [
    "AI customer service software",
    "AI customer support",
    "AI helpdesk",
    "AI employees",
    "AI phone agent",
    "AI chatbot for website",
    "customer service automation",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
  formatDetection: { telephone: false },
  twitter: {
    card: "summary_large_image",
    title: "ResolveX - AI employees for customer support and sales",
    description:
      "Answer enquiries, capture leads and resolve requests across chat, email and phone.",
  },
  openGraph: {
    title: "ResolveX - AI employees for customer support and sales",
    description:
      "Answer enquiries, capture leads and resolve requests across every connected channel.",
    type: "website",
    siteName: "ResolveX",
    locale: "en_US",
  },
  ...(process.env.GOOGLE_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.GOOGLE_SITE_VERIFICATION,
          other: process.env.BING_SITE_VERIFICATION
            ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
            : undefined,
        },
      }
    : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f6f7f9] text-[#101114] selection:bg-[#c8ff73] selection:text-[#101114]">
        {children}
        <CookieConsent />
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
