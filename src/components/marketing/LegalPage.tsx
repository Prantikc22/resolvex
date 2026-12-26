import type { ReactNode } from "react";
import { SetType } from "@/components/marketing/Reveal";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-5 pt-20 pb-28 md:px-8">
      <p className="label">Last updated {updated}</p>
      <h1 className="display mt-5 text-[48px] md:text-[72px]"><SetType text={`${title}`} now /></h1>
      <div className="mt-12 space-y-6 text-[16px] leading-relaxed text-ink-2 [&_h2]:mt-12 [&_h2]:text-[22px] [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-ink [&_li]:mt-1.5 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline">
        {children}
      </div>
    </article>
  );
}
