import { getIndustry } from "@/lib/seo-pages/industries";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "ResolveX use case";

export default async function Image({
  params,
}: {
  params: Promise<{ industry: string }>;
}) {
  const page = getIndustry((await params).industry);
  return ogImage({
    eyebrow: page?.eyebrow ?? "ResolveX use cases",
    title: page ? `${page.h1} ${page.h1Accent}` : "AI customer service",
  });
}
