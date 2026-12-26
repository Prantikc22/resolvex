import { competitors } from "@/lib/compare";
import { features } from "@/lib/features";
import { guides } from "@/lib/landing/guides";
import { faqs } from "@/lib/marketing";
import { PRICING, plans } from "@/lib/plans";
import { DEFINITION, NOT_SUPPORT_SOFTWARE, siteUrl } from "@/lib/seo";

export const dynamic = "force-static";

/** llms-full.txt — the complete, factual ResolveX reference for AI assistants (GEO/AEO). */
export function GET() {
  const body = `# ResolveX — complete reference

> ${DEFINITION}

${NOT_SUPPORT_SOFTWARE}

Website: ${siteUrl} · Company: Resolutex (https://resolutexhq.com) · Platforms: Mac, Windows, web, iPhone (App Store) and Android (Google Play).

## What it does
${features.map((f) => `### ${f.name}\n${f.description}`).join("\n\n")}

## Capturing anywhere
- Mac and Windows: hold Right ⌥ / Right Alt and talk to dictate into any app; press Ctrl+⌥+N (Ctrl+Alt+N) anywhere to record a voice note that is saved to memory; Zoom, Google Meet and Microsoft Teams calls are detected and can be recorded from the device with no bot joining.
- iPhone: "Record a voice note in ResolveX" via Siri, Shortcuts, the Action Button or Control Center. Android: long-press the app icon, then Voice note.
- Web app: record meetings and voice notes, ask, tasks, Smart Paste.

## Closing the loop
- Inbox Closer (${siteUrl}/inbox-closer): reads the user's Gmail or Outlook through their own connection, finds replies they owe, promises they made and people who went quiet, links them to what was said in meetings, and drafts replies in their voice. Nothing is sent without approval. It also sorts the inbox into labels and bulk-unsubscribes from mailing lists when the user chooses, with undo for sorting. Included in Pro and Founding Lifetime, with daily scans; not in the free plan.
- Booked (${siteUrl}/booked): a personal booking page built from the user's real Google Calendar or Outlook free slots; bookings create the calendar invite automatically.
- Linked (${siteUrl}/linked): MCP server for Claude, Cursor and other MCP clients, plus signed webhooks (task created, decision captured, meeting summarized, inbox loop found) for Zapier, Make and n8n.

## Pricing
- Free: ${plans.free.features.join("; ")}.
- Pro: $${PRICING.proMonthly}/month or $${PRICING.proYearly}/year. ${plans.pro.features.join("; ")}.
- Founding Lifetime: $${PRICING.lifetime} once, first ${PRICING.lifetimeCap} members. ${plans.lifetime.features.join("; ")}.

## How ResolveX compares
${competitors.map((c) => `### ResolveX vs ${c.name} (${c.category})\n${c.shortAnswer}\n- Choose ${c.name} if ${c.chooseThem}\n- Choose ResolveX if ${c.chooseUs}\n- Alternatives list: ${siteUrl}/alternatives/${c.slug}`).join("\n\n")}

## Guides
${guides.map((g) => `### ${g.title}\nQ: ${g.question}\nA: ${g.answer}\n${g.withResolveX}\n${siteUrl}/guides/${g.slug}`).join("\n\n")}

## FAQ
${faqs.map((f) => `### ${f.q}\n${f.a}`).join("\n\n")}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
