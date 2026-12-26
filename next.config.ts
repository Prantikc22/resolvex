import type { NextConfig } from "next";

/** Old addresses that still have a real equivalent. Pages of the retired support product answer 410 (src/lib/retired.ts). */
const legacy: [string, string, boolean][] = [
  ["/integrations/:app", "/integrations", true],
  ["/faq", "/pricing", true],
  ["/install", "/download", true],
  ["/company", "/about", true],
  ["/contact", "/about", true],
  ["/data-processing", "/privacy", true],
  ["/shipping-policy", "/refund-policy", true],
  ["/shipping-delivery", "/refund-policy", true],
  ["/invite/:token", "/signup", false],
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
        destination: `https://resolvex-downloads.getresolvex.workers.dev/${file}`,
        permanent: false,
      })),
      {
        source: "/",
        has: [{ type: "host" as const, value: "downloads.getresolvex.com" }],
        destination: "https://getresolvex.com/download",
        permanent: false,
      },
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
