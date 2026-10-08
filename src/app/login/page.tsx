import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { AuthPanel } from "@/components/auth/AuthPanel";

export const metadata: Metadata = pageMetadata({
  title: "Sign in",
  description: "Sign in to your ResolveX workspace.",
  path: "/login",
});

export default function LoginPage() {
  return <AuthPanel mode="login" />;
}
