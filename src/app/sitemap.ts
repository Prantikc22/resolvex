import type { MetadataRoute } from "next";
import { blogPosts } from "@/lib/blog";
import { competitors } from "@/lib/competitors";
import { helpArticles } from "@/lib/help-content";
import { siteUrl } from "@/lib/seo";
import { features } from "@/lib/seo-pages/features";
import { industries } from "@/lib/seo-pages/industries";
import { integrations } from "@/lib/seo-pages/integrations";

type Entry = MetadataRoute.Sitemap[number];
type Route = [path: string, Entry["changeFrequency"], priority: number];

const lastModified = new Date("2026-10-08");

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: Route[] = [
    ["", "weekly", 1],
    ["/pricing", "monthly", 0.95],
    ["/features", "monthly", 0.9],
    ...features.map((item): Route => [
      `/features/${item.slug}`,
      "monthly",
      0.85,
    ]),
    ["/use-cases", "monthly", 0.85],
    ...industries.map((item): Route => [
      `/use-cases/${item.slug}`,
      "monthly",
      0.8,
    ]),
    ["/integrations", "monthly", 0.8],
    ...integrations.map((item): Route => [
      `/integrations/${item.slug}`,
      "monthly",
      0.65,
    ]),
    ["/compare", "monthly", 0.8],
    ...competitors.map((item): Route => [
      `/compare/${item.slug}`,
      "monthly",
      item.popular ? 0.8 : 0.7,
    ]),
    ["/alternatives", "monthly", 0.8],
    ...competitors.map((item): Route => [
      `/alternatives/${item.slug}`,
      "monthly",
      item.popular ? 0.8 : 0.7,
    ]),
    ["/blog", "weekly", 0.85],
    ["/resources", "weekly", 0.7],
    ["/help", "weekly", 0.7],
    ["/demo", "monthly", 0.75],
    ["/install", "monthly", 0.7],
    ["/faq", "monthly", 0.7],
    ["/signup", "yearly", 0.6],
    ["/about", "monthly", 0.5],
    ["/contact", "monthly", 0.5],
    ["/security", "monthly", 0.5],
    ["/status", "weekly", 0.3],
    ["/terms", "yearly", 0.2],
    ["/privacy", "yearly", 0.2],
    ["/cookie-policy", "yearly", 0.2],
    ["/acceptable-use", "yearly", 0.2],
    ["/data-processing", "yearly", 0.2],
    ["/refund-policy", "yearly", 0.2],
    ["/shipping-delivery", "yearly", 0.2],
  ];

  return [
    ...routes.map(([path, changeFrequency, priority]) => ({
      url: `${siteUrl}${path}`,
      lastModified,
      changeFrequency,
      priority,
    })),
    ...blogPosts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...helpArticles.map((article) => ({
      url: `${siteUrl}/help/${article.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.55,
    })),
  ];
}
