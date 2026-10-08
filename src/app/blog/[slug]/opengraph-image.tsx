import { getBlogPost } from "@/lib/blog";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "ResolveX field notes";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = getBlogPost((await params).slug);
  return ogImage({
    eyebrow: post?.category ?? "Field notes",
    title: post?.title ?? "ResolveX field notes",
    subtitle: post ? `${post.readTime} · ResolveX field notes` : undefined,
  });
}
