import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

const privatePaths = [
  "/api/",
  "/app/",
  "/auth/",
  "/onboarding",
  "/forgot-password",
  "/reset-password",
  "/invite/",
  "/widget/embed",
  "/hc-domain",
  "/dev/",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: privatePaths }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
