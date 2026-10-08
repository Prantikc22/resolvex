import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ResolveX",
    short_name: "ResolveX",
    description:
      "AI employees for customer support and sales across chat, email and phone.",
    start_url: "/app",
    display: "standalone",
    background_color: "#f6f7f9",
    theme_color: "#111318",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
