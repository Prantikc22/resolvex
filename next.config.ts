import type { NextConfig } from "next";

/**
 * ResolveX 1.x (customer-support product) routes are permanently redirected
 * to their closest ResolveX 2.0 equivalent so existing links and indexed
 * pages keep resolving instead of 404ing.
 */
const legacyFeatureSlugs = [
  "ai-customer-service-agent",
  "ai-chatbot-for-website",
  "ai-phone-agent",
  "ai-receptionist",
  "ai-voice-agent-for-website",
  "ai-sales-agent",
  "ai-employees",
  "shared-inbox",
  "help-center-software",
  "sales-crm",
  "customer-service-automation",
  "live-chat-software",
];

// v1 compared a customer-support product with help-desk tools; those pages now land on the new comparison hub.
const legacyCompetitors = ["intercom", "zendesk", "freshdesk", "gorgias", "help-scout", "front", "zoho-desk", "hubspot-service-hub", "kustomer", "gladly", "reamaze", "tidio", "livechat", "crisp", "tawk-to", "chatwoot", "ada", "intercom-fin", "drift", "hubspot-crm", "pipedrive", "zoho-crm", "close", "freshsales", "retell-ai", "vapi", "bland-ai", "synthflow"];

const legacy: [string, string, boolean][] = [
  ...legacyCompetitors.map((slug): [string, string, boolean] => [`/compare/${slug}`, "/compare", true]),
  ["/integrations/:app", "/integrations", true],
  ...legacyCompetitors.map((slug): [string, string, boolean] => [`/alternatives/${slug}`, "/alternatives", true]),
  ["/use-cases", "/features", true],
  ["/use-cases/:path*", "/features", true],
  ["/blog", "/", true],
  ["/blog/:path*", "/", true],
  ["/help", "/security", true],
  ["/help/:path*", "/security", true],
  ["/support/:path*", "/", true],
  ["/resources", "/features", true],
  ["/faq", "/pricing", true],
  ["/demo", "/", true],
  ["/install", "/download", true],
  ["/company", "/about", true],
  ["/contact", "/about", true],
  ["/status", "/", false],
  ["/data-processing", "/privacy", true],
  ["/shipping-policy", "/refund-policy", true],
  ["/shipping-delivery", "/refund-policy", true],
  ["/invite/:token", "/signup", false],
  ["/widget/:path*", "/", true],
  ["/hc-domain", "/", true],
];

const nextConfig: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: ["127.0.0.1"],
  poweredByHeader: false,
  async redirects() {
    return [
      // Keep DNS at Namecheap. Vercel redirects; Cloudflare transfers the installers.
      ...["ResolveX-AppleSilicon.dmg", "ResolveX-Intel.dmg", "ResolveX-Setup.exe"].map((file) => ({
        source: `/${file}`,
        has: [{ type: "host" as const, value: "downloads.getresolvex.com" }],
        destination: `https://github.com/Prantikc22/resolvex/releases/latest/download/${file}`,
        permanent: false,
      })),
      {
        source: "/",
        has: [{ type: "host" as const, value: "downloads.getresolvex.com" }],
        destination: "https://getresolvex.com/download",
        permanent: false,
      },
      ...legacyFeatureSlugs.map((slug) => ({ source: `/features/${slug}`, destination: "/features", permanent: true })),
      ...legacy.map(([source, destination, permanent]) => ({ source, destination, permanent })),
    ];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "microphone=(self), display-capture=(self), camera=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
