import type { Metadata } from "next";

export const siteUrl = "https://www.getresolvex.com";
export const siteName = "ResolveX";

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  keywords,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const shareTitle = absoluteTitle ? title : `${title} | ${siteName}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      title: shareTitle,
      description,
      url: path,
      type: "website",
      siteName,
      locale: "en_US",
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: shareTitle }],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

export function absoluteUrl(path: string) {
  return new URL(path, siteUrl).toString();
}

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Resolutex",
    url: "https://resolutexhq.com",
    logo: absoluteUrl("/icon.svg"),
    brand: { "@type": "Brand", name: "ResolveX" },
  };
}

export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ResolveX",
    url: siteUrl,
    publisher: { "@type": "Organization", name: "Resolutex", url: "https://resolutexhq.com" },
  };
}

/** Short, quotable definition used by answer engines (AEO/GEO). */
export const DEFINITION =
  "ResolveX is a voice-first AI work assistant for Mac, web and iPhone by Resolutex. It combines system-wide AI dictation, meeting recording without a bot (Zoom, Google Meet, Teams), a searchable memory that answers with sources, live in-call help, Smart Paste, and follow-up actions in Gmail, Calendar, Outlook and Slack that run only after the user approves them. Free plan available; Pro costs $19 per month.";

export function softwareLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "ResolveX",
    applicationCategory: "ProductivityApplication",
    operatingSystem: "macOS 12+, Windows 10+, iOS 17+, Android 7+, Web",
    url: siteUrl,
    description: DEFINITION,
    featureList: [
      "AI dictation in any Mac app with filler removal and writing styles",
      "Meeting recording without a bot for Zoom, Google Meet, Microsoft Teams and Webex",
      "Zoom and Google Meet transcript import",
      "Searchable personal memory with cited answers",
      "Live in-meeting help grounded in the transcript",
      "Smart Paste clipboard transformations",
      "Approved follow-up emails, reminders, calendar events and Slack posts",
      "MCP server for Claude, Cursor and other AI assistants",
      "On-device speech recognition option",
    ],
    offers: [
      { "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD" },
      { "@type": "Offer", name: "Pro", price: "19", priceCurrency: "USD", priceSpecification: { "@type": "UnitPriceSpecification", price: "19", priceCurrency: "USD", unitText: "MONTH" } },
      { "@type": "Offer", name: "Pro (yearly)", price: "180", priceCurrency: "USD", priceSpecification: { "@type": "UnitPriceSpecification", price: "180", priceCurrency: "USD", unitText: "YEAR" } },
      { "@type": "Offer", name: "Founding Lifetime", price: "249", priceCurrency: "USD" },
    ],
    publisher: { "@type": "Organization", name: "Resolutex", url: "https://resolutexhq.com" },
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
  };
}

export function breadcrumbLd(trail: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: absoluteUrl(path) })),
  };
}

export function articleLd(a: { title: string; description: string; path: string; updated: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    mainEntityOfPage: absoluteUrl(a.path),
    dateModified: a.updated,
    author: { "@type": "Organization", name: "Resolutex", url: "https://resolutexhq.com" },
    publisher: { "@type": "Organization", name: "Resolutex", url: "https://resolutexhq.com" },
  };
}

export function howToLd(name: string, steps: string[]) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    step: steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text })),
  };
}
