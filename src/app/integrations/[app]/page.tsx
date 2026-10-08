import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SeoLanding } from "@/components/marketing/SeoLanding";
import { JsonLd } from "@/components/seo/JsonLd";
import { integrationContent } from "@/lib/seo-pages/integration-content";
import {
  getIntegration,
  integrationLogo,
  integrations,
} from "@/lib/seo-pages/integrations";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ app: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return integrations.map((item) => ({ app: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getIntegration((await params).app);
  if (!item) return {};
  const page = integrationContent(item);
  return pageMetadata({
    title: page.title,
    absoluteTitle: true,
    description: page.description,
    path: `/integrations/${item.slug}`,
    keywords: page.keywords,
  });
}

export default async function Page({ params }: Props) {
  const item = getIntegration((await params).app);
  if (!item) notFound();
  const page = integrationContent(item);
  const crumbs: Array<[string, string]> = [
    ["Integrations", "/integrations"],
    [item.name, `/integrations/${item.slug}`],
  ];
  const sameCategory = integrations.filter(
    (other) => other.category === item.category && other.slug !== item.slug,
  );
  return (
    <>
      <JsonLd data={[faqLd(page.faq), breadcrumbLd(crumbs)]} />
      <SeoLanding
        page={page}
        crumbs={crumbs}
        visual={
          <span className="grid size-20 place-items-center rounded-[18px] border border-black/10 bg-white shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={integrationLogo(item)}
              alt={`${item.name} logo`}
              width={44}
              height={44}
            />
          </span>
        }
      >
        {sameCategory.length > 0 && (
          <section className="px-4 pt-20 sm:px-6 md:pt-28">
            <div className="mx-auto max-w-[1100px]">
              <h2 className="text-2xl font-semibold tracking-[-.03em]">
                Other {item.category.toLowerCase()} integrations
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {sameCategory.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/integrations/${other.slug}`}
                    className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-medium hover:border-[#ff5c35]/50"
                  >
                    {other.name}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </SeoLanding>
    </>
  );
}
