import { getFeature } from "@/lib/seo-pages/features";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "ResolveX feature";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const page = getFeature((await params).slug);
  return ogImage({
    eyebrow: page?.eyebrow ?? "ResolveX",
    title: page
      ? `${page.h1} ${page.h1Accent}`
      : "AI employees for every customer",
  });
}
