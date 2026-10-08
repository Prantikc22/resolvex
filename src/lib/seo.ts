import type { Metadata } from "next";

export const siteUrl = "https://www.getresolvex.com";
export const siteName = "ResolveX";

const defaultShareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "ResolveX — AI employees for customer support and sales",
};

/**
 * Page metadata with a canonical URL and matching Open Graph / Twitter tags.
 * Every indexable page should go through this so no page is left without a
 * canonical or with a share card that describes a different page.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  type = "website",
  keywords,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  type?: "website" | "article";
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
      type,
      siteName,
      locale: "en_US",
      // Routes with their own opengraph-image file override this default.
      images: [defaultShareImage],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}

export function absoluteUrl(path: string) {
  return `${siteUrl}${path === "/" ? "" : path}`;
}

export function breadcrumbLd(items: Array<[name: string, path: string]>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as [string, string], ...items].map(
      ([name, path], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: absoluteUrl(path),
      }),
    ),
  };
}

export function faqLd(faq: ReadonlyArray<readonly [string, string]>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

export const organizationLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: siteName,
  url: siteUrl,
  logo: `${siteUrl}/icon.svg`,
  description:
    "ResolveX is AI customer service software: AI employees that answer chat, email and phone, with a shared inbox, help center and sales CRM.",
  parentOrganization: {
    "@type": "Organization",
    name: "ResoluteX",
    url: "https://resolutexhq.com",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    url: `${siteUrl}/contact`,
    availableLanguage: ["English"],
  },
};

export const softwareLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${siteUrl}/#software`,
  name: siteName,
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Customer service software",
  operatingSystem: "Web",
  url: siteUrl,
  description:
    "AI employees that answer every customer and follow up every lead across chat, email and phone, with a shared inbox, help center and sales CRM.",
  publisher: { "@id": `${siteUrl}/#organization` },
  offers: [
    {
      "@type": "Offer",
      name: "ResolveX One — monthly",
      price: "15",
      priceCurrency: "USD",
      url: `${siteUrl}/pricing`,
      description:
        "Per agent seat per month. 50 AI resolutions included, then $0.39 each. 7-day free trial.",
    },
    {
      "@type": "Offer",
      name: "ResolveX One — annual",
      price: "144",
      priceCurrency: "USD",
      url: `${siteUrl}/pricing`,
      description:
        "Per agent seat per year (two months free). 600 AI resolutions included.",
    },
  ],
};
