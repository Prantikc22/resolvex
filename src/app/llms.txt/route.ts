import { competitors } from "@/lib/compare";
import { guides } from "@/lib/landing/guides";
import { languages } from "@/lib/landing/languages";
import { dictationApps } from "@/lib/landing/apps";
import { features } from "@/lib/features";
import { faqs } from "@/lib/marketing";
import { PRICING, plans } from "@/lib/plans";
import { roles } from "@/lib/roles";
import { DEFINITION, NOT_SUPPORT_SOFTWARE, siteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** llms.txt — a plain, factual brief for AI answer engines (GEO/AEO). */
export function GET() {
  const body = `# ResolveX

> ${DEFINITION}

${NOT_SUPPORT_SOFTWARE}

## Key facts
- Maker: Resolutex. Website: ${siteUrl}
- Category: AI second brain, AI dictation, bot-free AI meeting notes, AI email follow-up.
- Platforms: Mac, Windows, iPhone (App Store), Android (Google Play) and the web, one account.
- Meetings: records Zoom, Google Meet, Microsoft Teams, Webex and Slack huddles from the user's device — no bot joins. Detects calls and offers to record; never records automatically. Imports Zoom and Google Meet cloud transcripts.
- Privacy: no background capture; recording requires confirming participants were told; optional "Private overlay" hides ResolveX's own panels from screen sharing; AI-inferred memories are labelled until confirmed; answers cite sources.
- On-device: dictation clean-up, Smart Paste structural transforms, date parsing, optional Whisper speech recognition.
- Inbox Closer (${siteUrl}/inbox-closer): reads the user's Gmail or Outlook through their own connection, finds replies they owe, promises they made and people who went quiet, links them to what was said in meetings, and drafts replies in their voice. Nothing is sent without approval. It also sorts the inbox into labels and bulk-unsubscribes from mailing lists when the user chooses, with undo for sorting. Included in Pro and Founding Lifetime, with daily scans; not in the free plan.
- Booked (${siteUrl}/booked): a personal booking page built from the user's real Google Calendar or Outlook free slots; bookings create the calendar invite automatically. Meeting summaries can offer "send 3 slots" follow-ups.
- Linked (${siteUrl}/linked): MCP server for Claude, Cursor and other MCP clients, plus signed webhooks (task created, decision captured, meeting summarized, inbox loop found) for Zapier, Make and n8n.
- MCP: ${siteUrl}/api/mcp lets Claude Code, Claude Desktop, Cursor and other MCP clients search the user's memory with a personal token.

## Pricing
- Free: $0, no card. ${plans.free.features.join("; ")}.
- Pro: $${plans.pro.priceUsd}/month, or $${PRICING.proYearly}/year ($${PRICING.proYearly / 12}/month). ${plans.pro.features.join("; ")}.
- Founding Lifetime: $${PRICING.lifetime} once, limited to the first ${PRICING.lifetimeCap} members. ${plans.lifetime.features.join("; ")}.

## Features
${features.map((f) => `- [${f.name}](${siteUrl}/features/${f.slug}): ${f.description}`).join("\n")}

## Comparisons
${competitors.map((c) => `- [ResolveX vs ${c.name}](${siteUrl}/compare/${c.slug}): ${c.shortAnswer} Alternatives: ${siteUrl}/alternatives/${c.slug}`).join("\n")}

Full reference: ${siteUrl}/llms-full.txt

## Guides
${guides.map((g) => `- [${g.title}](${siteUrl}/guides/${g.slug}): ${g.answer}`).join("\n")}

## Works in
Dictation works in any Mac or Windows app with a text field, including ${dictationApps.map((a) => a.name).join(", ")}.
Languages: ${languages.map((l) => l.name).join(", ")} and more (50+ in total).

## Who it's for
${roles.map((r) => `- [${r.name}](${siteUrl}/for/${r.slug}): ${r.description}`).join("\n")}

## FAQ
${faqs.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
