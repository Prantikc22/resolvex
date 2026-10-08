import { getCompetitor } from "@/lib/competitors";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "ResolveX comparison";

export default async function Image({
  params,
}: {
  params: Promise<{ competitor: string }>;
}) {
  const competitor = getCompetitor((await params).competitor);
  return ogImage({
    eyebrow: "Comparison",
    title: `ResolveX vs ${competitor?.name ?? "the rest"}`,
  });
}
