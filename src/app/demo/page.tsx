import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Workspace } from "@/components/workspace/Workspace";

export const metadata: Metadata = pageMetadata({
  title: "Interactive Product Demo — Try ResolveX Without Signing Up",
  description:
    "Click through a live ResolveX workspace: shared inbox, AI employees, voice, help center and sales CRM. No signup needed.",
  path: "/demo",
});

export default function DemoPage() {
  return <Workspace demo />;
}
