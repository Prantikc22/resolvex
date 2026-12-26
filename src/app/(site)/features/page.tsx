import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { features } from "@/lib/features";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Features", description: "AI dictation, personal memory, meeting notes, a contextual assistant, approved actions and Smart Paste — one product.", path: "/features" });

export default function FeaturesPage() {
  return (
    <>
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-16 md:px-8">
        <p className="label">Features</p>
        <h1 className="display mt-5 max-w-4xl text-[56px] md:text-[96px]"><SetType text="Six habits. One assistant." accent="One assistant." now /></h1>
      </section>
      <section className="mx-auto max-w-[1240px] px-5 pb-24 md:px-8">
        <ul className="border-t border-ink">
          {features.map((f, i) => (
            <li key={f.slug} className="border-b border-line">
              <Link href={`/features/${f.slug}`} className="group grid items-baseline gap-4 py-8 md:grid-cols-[80px_1fr_1.4fr_40px]">
                <span className="mono text-[12px] text-muted">0{i + 1}</span>
                <span className="text-[28px] font-semibold tracking-[-0.03em] transition-transform duration-500 group-hover:translate-x-2">{f.name}</span>
                <span className="text-[15.5px] text-ink-2">{f.description}</span>
                <ArrowUpRight className="size-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <FinalCta />
    </>
  );
}
