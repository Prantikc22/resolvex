import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoLanding } from "@/components/marketing/SeoLanding";
import { JsonLd } from "@/components/seo/JsonLd";
import { features, getFeature } from "@/lib/seo-pages/features";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return features.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getFeature((await params).slug);
  if (!page) return {};
  return pageMetadata({
    title: page.title,
    absoluteTitle: true,
    description: page.description,
    path: `/features/${page.slug}`,
    keywords: page.keywords,
  });
}

export default async function Page({ params }: Props) {
  const page = getFeature((await params).slug);
  if (!page) notFound();
  return (
    <>
      <JsonLd
        data={[
          faqLd(page.faq),
          breadcrumbLd([
            ["Features", "/features"],
            [page.name, `/features/${page.slug}`],
          ]),
        ]}
      />
      <SeoLanding
        page={page}
        crumbs={[
          ["Features", "/features"],
          [page.name, `/features/${page.slug}`],
        ]}
      />
    </>
  );
}
