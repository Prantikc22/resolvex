import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoLanding } from "@/components/marketing/SeoLanding";
import { JsonLd } from "@/components/seo/JsonLd";
import { getIndustry, industries } from "@/lib/seo-pages/industries";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ industry: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return industries.map((item) => ({ industry: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getIndustry((await params).industry);
  if (!page) return {};
  return pageMetadata({
    title: page.title,
    absoluteTitle: true,
    description: page.description,
    path: `/use-cases/${page.slug}`,
    keywords: page.keywords,
  });
}

export default async function Page({ params }: Props) {
  const page = getIndustry((await params).industry);
  if (!page) notFound();
  const crumbs: Array<[string, string]> = [
    ["Use cases", "/use-cases"],
    [page.name, `/use-cases/${page.slug}`],
  ];
  return (
    <>
      <JsonLd data={[faqLd(page.faq), breadcrumbLd(crumbs)]} />
      <SeoLanding page={page} crumbs={crumbs} />
    </>
  );
}
