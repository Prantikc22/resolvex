import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { tools } from "@/lib/tools";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Free tools — typing test, meeting cost calculator, dictation & text converters",
  description: "Free, private tools that run in your browser: typing speed test, meeting cost calculator, online dictation, filler word remover, table to Markdown, JSON formatter and more.",
  path: "/tools",
  keywords: ["free productivity tools", "typing speed test", "meeting cost calculator", "online dictation", "table to markdown"],
});

const GROUPS: [string, string[]][] = [
  ["Your time", ["typing-speed-test", "meeting-cost-calculator", "time-saved-calculator"]],
  ["Voice", ["online-dictation", "filler-word-remover"]],
  ["Text & tables", ["table-to-markdown", "slack-table-formatter", "json-formatter", "remove-line-breaks", "case-converter", "remove-duplicate-lines", "extract-emails-and-links"]],
];

export default function ToolsPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([["Free tools", "/tools"]])} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-12 md:px-8">
        <p className="label">Free tools</p>
        <h1 className="display mt-5 max-w-4xl text-[52px] md:text-[96px]"><SetType text="Useful, free, and private." accent="and private." now /></h1>
        <p className="mt-6 max-w-xl text-[18px] text-ink-2">Every tool runs entirely in your browser. Nothing you type or paste is uploaded, and there&apos;s no sign-up.</p>
      </section>
      {GROUPS.map(([label, slugs]) => (
        <section key={label} className="mx-auto max-w-[1240px] px-5 pb-14 md:px-8">
          <p className="label mb-4">{label}</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {slugs.map((slug) => {
              const t = tools.find((x) => x.slug === slug)!;
              return (
                <Link key={slug} href={`/tools/${slug}`} className="group flex flex-col justify-between rounded-2xl border border-line bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-ink">
                  <div>
                    <p className="text-[20px] font-semibold tracking-[-0.02em]">{t.name}</p>
                    <p className="mt-2 line-clamp-3 text-[14px] text-ink-2">{t.description}</p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1 text-[13.5px]">Open tool <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      <FinalCta />
    </>
  );
}
