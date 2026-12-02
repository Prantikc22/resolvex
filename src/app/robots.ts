import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

const PRIVATE = ["/app", "/api", "/onboarding", "/link", "/auth"];

// Search engines and AI answer engines are welcome on every public page, so
// ResolveX can be found and cited in Google, Bing, ChatGPT, Claude, Perplexity
// and Apple Intelligence. Signed-in app pages and APIs stay private.
const AI_AND_SEARCH = [
  "Googlebot", "Bingbot", "Applebot", "Applebot-Extended", "Google-Extended",
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "anthropic-ai",
  "PerplexityBot", "Perplexity-User", "DuckAssistBot", "YouBot", "cohere-ai", "Meta-ExternalAgent", "Amazonbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_AND_SEARCH, allow: ["/", "/llms.txt", "/llms-full.txt"], disallow: PRIVATE },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
