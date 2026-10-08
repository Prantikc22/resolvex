import { blogPosts } from "@/lib/blog";
import { competitors } from "@/lib/competitors";
import { money, pricing, voicePacks } from "@/lib/pricing";
import { siteUrl } from "@/lib/seo";
import { features } from "@/lib/seo-pages/features";
import { industries } from "@/lib/seo-pages/industries";
import { integrations } from "@/lib/seo-pages/integrations";

export const dynamic = "force-static";

/** llms.txt: a plain-language map of the site for AI assistants and answer engines. */
export function GET() {
  const link = (label: string, path: string, note?: string) =>
    `- [${label}](${siteUrl}${path})${note ? `: ${note}` : ""}`;
  const packs = voicePacks
    .map(
      (pack) =>
        `${pack.minutes.toLocaleString("en-US")} minutes for ${money(pack.price)}`,
    )
    .join(", ");
  const body = `# ResolveX

> ResolveX is AI customer service software. AI employees answer customers and follow up leads across website chat, email, website voice and phone calls, and complete tasks in 40+ connected apps with approvals and audit logs. A shared inbox, help center on your own domain and a sales CRM are included. Built by ResoluteX.

## Pricing
- One plan: ${money(pricing.agent)} per agent seat per month, or ${money(pricing.annualSeat)} per seat per year (two months free).
- ${pricing.includedResolutions} AI resolutions included each month (${pricing.includedResolutionsAnnual} per year on annual), then ${money(pricing.resolution)} per completed AI resolution. Drafts and human handoffs are not billed.
- AI voice (website voice and phone agents) uses prepaid minute packs: ${packs}. Minutes never expire. Phone numbers stay with the customer's own carrier (Twilio, Plivo, Exotel, Vonage or SIP).
- Collaborators are free. ${pricing.trialDays}-day free trial; the trial includes Arlo text replies, voice starts with the paid plan.
${link("Pricing", "/pricing")}

## Product
${features.map((item) => link(item.name, `/features/${item.slug}`, item.description)).join("\n")}
${link(
  "Integrations",
  "/integrations",
  `${integrations.length}+ apps including ${integrations
    .slice(0, 12)
    .map((item) => item.name)
    .join(", ")}`,
)}
${link("Interactive demo", "/demo")}
${link("Install the messenger", "/install")}

## Use cases
${industries.map((item) => link(item.name, `/use-cases/${item.slug}`, item.description)).join("\n")}

## Comparisons
${competitors.map((item) => link(`ResolveX vs ${item.name}`, `/compare/${item.slug}`)).join("\n")}

## Alternatives guides
${competitors.map((item) => link(`${item.name} alternatives`, `/alternatives/${item.slug}`)).join("\n")}

## Guides
${blogPosts.map((post) => link(post.title, `/blog/${post.slug}`, post.description)).join("\n")}
${link("Help center", "/help")}
${link("FAQ", "/faq")}
${link("Security", "/security")}
`;
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
