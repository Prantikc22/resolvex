import { getCompetitor } from "@/lib/competitors";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Best alternatives compared";

export default async function Image({
  params,
}: {
  params: Promise<{ competitor: string }>;
}) {
  const competitor = getCompetitor((await params).competitor);
  return ogImage({
    eyebrow: "Honest comparison · 2026",
    title: `The best ${competitor?.name ?? ""} alternatives`,
  });
}
