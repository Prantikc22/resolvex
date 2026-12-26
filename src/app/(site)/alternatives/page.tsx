import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { competitors } from "@/lib/compare";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { SetType } from "@/components/marketing/Reveal";

export const metadata: Metadata = pageMetadata({
  title: "Alternatives to Wispr Flow, Inbox Zero, Granola, Otter and more",
  description: "Honest lists of the best alternatives to popular AI dictation apps, email assistants, AI notetakers and meeting assistants, with what each is best for.",
  path: "/alternatives",
  keywords: ["Wispr Flow alternative", "Inbox Zero alternative", "Superhuman alternative", "Cluely alternative", "TwinMind alternative", "Otter alternative", "Granola alternative", "AI notetaker alternatives"],
});

export default function AlternativesHub() {
  return (
    <>
      <JsonLd data={[breadcrumbLd([["Alternatives", "/alternatives"]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-12 md:px-8">
        <p className="label">Alternatives</p>
        <h1 className="display mt-5 max-w-4xl text-[46px] md:text-[84px]"><SetType text="Looking for something else?" now /></h1>
        <p className="mt-6 max-w-2xl text-[19px] leading-relaxed text-ink-2">Fair lists of alternatives to the tools people compare us with — and when each one is the better pick.</p>
      </section>
      <section className="mx-auto max-w-[1240px] px-5 pb-24 md:px-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {competitors.map((c) => (
            <Link key={c.slug} href={`/alternatives/${c.slug}`} className="group card-lift flex items-center justify-between rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
              <span>
                <span className="block text-[17px] font-semibold tracking-[-0.02em]">{c.name} alternatives</span>
                <span className="block text-[13.5px] text-muted">{c.category}</span>
              </span>
              <ArrowUpRight className="size-4 opacity-40 transition-opacity group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </section>
      <FinalCta />
    </>
  );
}
