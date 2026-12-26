import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { guides } from "@/lib/landing/guides";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { SetType } from "@/components/marketing/Reveal";

export const metadata: Metadata = pageMetadata({
  title: "Guides: meeting notes, dictation and follow-ups",
  description: "Practical, honest guides: recording meetings without a bot, AI notes for Zoom, Meet and Teams, action items, follow-up emails, private notetaking and the best dictation apps.",
  path: "/guides",
  keywords: ["AI meeting notes guide", "how to record meetings without a bot", "meeting follow-up email", "best AI notetaker"],
});

export default function GuidesHub() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([["Guides", "/guides"]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-12 md:px-8">
        <p className="label">Guides</p>
        <h1 className="display mt-5 max-w-4xl text-[46px] md:text-[84px]"><SetType text="Straight answers to work questions." now /></h1>
        <p className="mt-6 max-w-2xl text-[19px] leading-relaxed text-ink-2">Each guide answers the question first, gives steps that work with any tool, and says plainly where ResolveX fits — and where it doesn&apos;t.</p>
      </section>
      <section className="mx-auto max-w-[1240px] px-5 pb-24 md:px-8">
        <div className="grid gap-3 md:grid-cols-2">
          {guides.map((g) => (
            <Link key={g.slug} href={`/guides/${g.slug}`} className="group flex flex-col rounded-[22px] border border-line bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-ink">
              <span className="flex items-start justify-between gap-4 text-[19px] font-semibold tracking-[-0.02em]">{g.title}<ArrowUpRight className="mt-1 size-4 shrink-0 opacity-40 transition-opacity group-hover:opacity-100" /></span>
              <span className="mt-2 line-clamp-2 text-[14.5px] text-muted">{g.answer}</span>
            </Link>
          ))}
        </div>
      </section>
      <FinalCta />
    </>
  );
}
