import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Install the AI Chat Widget on Any Website",
  description:
    "Add the ResolveX AI chat and voice messenger to WordPress, Shopify, Webflow, Wix, Squarespace or any site with one script tag. Step-by-step instructions.",
  path: "/install",
});

export default function InstallLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
