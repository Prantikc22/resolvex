import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "ResolveX — AI employees for customer support and sales";

export default function Image() {
  return ogImage({
    eyebrow: "AI customer service software",
    title: "AI employees that answer every customer and follow up every lead",
  });
}
