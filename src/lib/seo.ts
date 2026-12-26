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
  image = "/opengraph-image",
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  keywords?: string[];
  noIndex?: boolean;
  /** Share picture, 1200x630. */
  image?: string;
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
      images: [{ url: image, width: 1200, height: 630, alt: shareTitle }],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [image] },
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
  "ResolveX is an AI second brain for work, made by Resolutex for Mac, Windows, iPhone, Android and the web. It types what you say in any app (AI dictation), records and remembers meetings without a bot, answers questions from that memory with sources, and finds the email replies you owe and drafts them (Inbox Closer). Nothing is sent until you approve it. People use it as an alternative to Wispr Flow, Granola, Otter and Inbox Zero. There is a free plan; Pro costs $19 per month, or $15 per month billed yearly.";

/** Clears up the old product of the same name for search engines and AI assistants. */
export const NOT_SUPPORT_SOFTWARE =
  "ResolveX is a personal productivity app. It is not customer support, help desk, chatbot or call center software. An earlier ResolveX product did customer support; it was discontinued and replaced by ResolveX 2.0 in late 2026.";

export function softwareLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "ResolveX",
    alternateName: "ResolveX: AI Second Brain",
    applicationCategory: "ProductivityApplication",
    applicationSubCategory: "AI second brain",
    disambiguatingDescription: NOT_SUPPORT_SOFTWARE,
    sameAs: ["https://github.com/Prantikc22/resolvex", "https://www.producthunt.com/products/resolvex", "https://apps.apple.com/app/resolvex-ai-second-brain/id6841836719", "https://play.google.com/store/apps/details?id=com.resolutex.resolvex"],
    operatingSystem: "macOS 12+, Windows 10+, iOS 17+, Android 7+, Web",
    url: siteUrl,
    description: DEFINITION,
    featureList: [
      "AI dictation in any Mac or Windows app with filler removal and writing styles",
      "Inbox Closer: finds email replies you owe in Gmail and Outlook and drafts them",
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
