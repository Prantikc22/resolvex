import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { PublishedHelpCenter } from "@/components/help/PublishedHelpCenter";
import { getPublishedHelpCenterForHost } from "@/lib/help-center/domain";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Root of a customer's custom help-center domain. The proxy rewrites "/" on
 * non-platform hosts here, so the marketing homepage can stay static.
 */
export async function generateMetadata(): Promise<Metadata> {
  const helpCenter = await getPublishedHelpCenterForHost(
    (await headers()).get("host") ?? "",
  );
  return helpCenter
    ? { title: { absolute: `${helpCenter.name} help center` } }
    : { robots: { index: false, follow: false } };
}

export default async function CustomDomainHelpCenter() {
  const helpCenter = await getPublishedHelpCenterForHost(
    (await headers()).get("host") ?? "",
  );
  if (!helpCenter) redirect("https://www.getresolvex.com/");
  const { data: articles } = await createAdminClient()
    .from("knowledge_articles")
    .select("id,title,body,source_url,updated_at")
    .eq("organization_id", helpCenter.organization_id)
    .eq("status", "approved")
    .order("updated_at", { ascending: false })
    .limit(100);
  return (
    <PublishedHelpCenter helpCenter={helpCenter} articles={articles ?? []} />
  );
}
