import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  AlternativesPage,
  alternativesFaq,
} from "@/components/marketing/AlternativesPage";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  competitors,
  getCompetitor,
  relatedCompetitors,
} from "@/lib/competitors";
import { absoluteUrl, breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ competitor: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return competitors.map((item) => ({ competitor: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const competitor = getCompetitor((await params).competitor);
  if (!competitor) return {};
  return pageMetadata({
    title: `${relatedCompetitors(competitor, 6).length + 1} Best ${competitor.name} Alternatives in 2026 (Honest Comparison)`,
    absoluteTitle: true,
    description: `Looking for a ${competitor.name} alternative? Compare ResolveX and other top options on pricing model, AI, voice and migration — with an honest take on when to stay with ${competitor.name}.`,
    path: `/alternatives/${competitor.slug}`,
    type: "article",
    keywords: [
      `${competitor.name} alternatives`,
      `${competitor.name} alternative`,
      `${competitor.name} competitors`,
      `apps like ${competitor.name}`,
    ],
  });
}

export default async function Page({ params }: Props) {
  const competitor = getCompetitor((await params).competitor);
  if (!competitor) notFound();
  const others = relatedCompetitors(competitor, 6);
  return (
    <>
      <JsonLd
        data={[
          faqLd(alternativesFaq(competitor)),
          breadcrumbLd([
            ["Compare", "/compare"],
            [
              `${competitor.name} alternatives`,
              `/alternatives/${competitor.slug}`,
            ],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: `Best ${competitor.name} alternatives`,
            itemListElement: [
              { name: "ResolveX", url: absoluteUrl("/") },
              ...others.map((item) => ({
                name: item.name,
                url: absoluteUrl(`/compare/${item.slug}`),
              })),
            ].map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              ...item,
            })),
          },
        ]}
      />
      <AlternativesPage competitor={competitor} />
    </>
  );
}
