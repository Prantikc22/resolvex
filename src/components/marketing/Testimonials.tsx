"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { useClientValue } from "@/lib/client/use-client-value";
import { ArrowUpRight, Quote } from "lucide-react";
import { publishedTestimonials, type Testimonial } from "@/lib/testimonials";
import { cn } from "@/lib/utils";
import { SetType } from "@/components/marketing/Reveal";

const TONES: Record<NonNullable<Testimonial["tone"]>, string> = {
  paper: "bg-[#ffffff] text-ink border-line shadow-[0_18px_40px_-28px_rgba(11,18,32,0.35)]",
  ink: "bg-night text-paper border-white/10",
  forest: "bg-forest-2 text-paper border-forest-line",
};

/**
 * Approved quotes only. Two rows drifting in opposite directions.
 * Until there are approved quotes, an honest note takes the slot.
 */
export function Testimonials() {
  const reduce = useClientValue(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, false);
  const items = publishedTestimonials;
  if (items.length === 0) return <FoundingNote />;
  if (items.length < 4 || reduce) {
    return (
      <Shell>
        <div className="mx-auto mt-12 grid max-w-[1240px] gap-4 px-5 md:grid-cols-3 md:px-8">
          {items.slice(0, 6).map((t) => <Card key={t.name} t={t} />)}
        </div>
      </Shell>
    );
  }
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half)];
  return (
    <Shell>
      <div className="mt-12 space-y-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        {rows.map((row, r) => (
          <div key={r} className="group flex overflow-hidden">
            <motion.div
              className="flex w-max gap-4 pr-4"
              animate={{ x: r === 0 ? ["0%", "-50%"] : ["-50%", "0%"] }}
              transition={{ duration: row.length * 11, repeat: Infinity, ease: "linear" }}
            >
              {[...row, ...row].map((t, i) => <Card key={`${t.name}-${i}`} t={t} />)}
            </motion.div>
          </div>
        ))}
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section className="overflow-hidden border-t border-line bg-paper-2 py-24 text-ink md:py-28">
      <div className="mx-auto max-w-[1240px] px-5 md:px-8">
        <p className="label">In their words</p>
        <h2 className="display mt-4 text-[40px] md:text-[60px]"><SetType text="People who stopped losing what was said." accent="losing what was said." /></h2>
      </div>
      {children}
    </section>
  );
}

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className={cn("flex w-[320px] shrink-0 flex-col rounded-[24px] border p-6 md:w-[400px]", TONES[t.tone ?? "paper"])}>
      <Quote className="size-5 opacity-40" />
      <blockquote className="mt-4 text-[20px] leading-snug">“{t.quote}”</blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-6">
        {t.photo ? (
          <Image src={t.photo} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />
        ) : (
          <span className="grid size-10 place-items-center rounded-full bg-current/10 text-[15px] font-semibold">{t.name.slice(0, 1)}</span>
        )}
        <span className="min-w-0">
          <span className="block truncate text-[14.5px] font-medium">{t.name}</span>
          <span className="block truncate text-[13px] opacity-70">
            {t.role ?? (t.handle ? <a href={`https://x.com/${t.handle}`} target="_blank" rel="noopener noreferrer nofollow" className="hover:underline">@{t.handle}</a> : null)}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

function FoundingNote() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="grid gap-8 rounded-[28px] border border-line bg-card p-8 md:grid-cols-[1.3fr_1fr] md:items-center md:p-12"
        >
          <div>
            <p className="label">In their words</p>
            <p className="mt-4 text-[30px] leading-snug md:text-[40px]">No paid quotes. No made-up reviews. Just real ones, soon.</p>
            <p className="mt-5 max-w-lg text-[15.5px] leading-relaxed text-ink-2">
              ResolveX is new. Early users&apos; notes will appear here with their name, only after they&apos;ve approved the wording.
            </p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <Link href="/pricing" className="inline-flex items-center justify-center gap-1.5 rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-paper transition-transform hover:-translate-y-0.5">
              Become a founding member <ArrowUpRight className="size-4" />
            </Link>
            <a href="mailto:hello@resolutex.com?subject=My%20ResolveX%20story" className="text-[14px] text-muted underline decoration-line underline-offset-4 hover:text-ink">
              Already using it? Tell us how it went
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
