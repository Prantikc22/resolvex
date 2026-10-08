import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { AuthPanel } from "@/components/auth/AuthPanel";

export const metadata: Metadata = pageMetadata({
  title: "Start your free 7-day trial",
  description:
    "Create a ResolveX workspace in minutes. AI employees for chat, email and phone, shared inbox, help center and CRM. $15 per seat after the trial.",
  path: "/signup",
});

export default function SignupPage() {
  return <AuthPanel mode="signup" />;
}
