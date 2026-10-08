import { getIntegration } from "@/lib/seo-pages/integrations";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "ResolveX integration";

export default async function Image({
  params,
}: {
  params: Promise<{ app: string }>;
}) {
  const item = getIntegration((await params).app);
  return ogImage({
    eyebrow: item ? `${item.category} integration` : "Integrations",
    title: item
      ? `ResolveX + ${item.name}: AI employees that work in ${item.name}`
      : "40+ integrations for AI employees",
  });
}
