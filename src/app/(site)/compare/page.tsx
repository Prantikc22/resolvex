import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check, Minus } from "lucide-react";
import { SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { ShortAnswer } from "@/components/marketing/ShortAnswer";
import { JsonLd } from "@/components/seo/JsonLd";
import { competitors, REVIEWED } from "@/lib/compare";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "ResolveX vs Wispr Flow, Inbox Zero, Granola, Otter & more",
  description: "Honest comparisons of ResolveX with popular AI dictation, meeting-notes and AI assistant tools — what each is best at, and when to choose which.",
  path: "/compare",
  keywords: ["best AI dictation app", "best AI meeting notes app", "Wispr Flow vs Otter", "AI notetaker comparison", "AI work assistant comparison"],
});

const MATRIX: [string, boolean][] = [
  ["Dictation into any Mac or Windows app", true],
  ["Meeting notes without a bot", true],
  ["Finds and drafts the email replies you owe", true],
  ["Memory you can ask, with cited sources", true],
  ["Live help during calls", true],
  ["Smart Paste (clipboard reshaping)", true],
  ["Follow-up actions that run after approval", true],
  ["MCP server for your own AI", true],
  ["On-device speech recognition option", true],
];

export default function ComparePage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([["Compare", "/compare"]])} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-12 md:px-8">
        <p className="label">Compare</p>
        <h1 className="display mt-5 max-w-5xl text-[52px] md:text-[96px]"><SetType text="Four tools, or one?" accent="or one?" now /></h1>
        <div className="mt-10 max-w-3xl">
          <ShortAnswer
            question="How is ResolveX different from Wispr Flow, Inbox Zero, Granola or Otter?"
            answer="Each is strongest at one job: dictation, email or meeting notes. ResolveX is an AI second brain that does those jobs in one app with one memory, and then follows through: the follow-up email, reminder and calendar invite are prepared from what was said and run only after you approve them."
            updated={REVIEWED}
          />
        </div>
      </section>
      <section className="mx-auto max-w-[1240px] px-5 pb-16 md:px-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {competitors.map((c) => (
            <Link key={c.slug} href={`/compare/${c.slug}`} className="group flex flex-col justify-between rounded-2xl border border-line bg-card p-6 transition-all hover:-translate-y-0.5 hover:border-ink">
              <div>
                <p className="label">{c.category}</p>
                <p className="mt-3 text-[24px] font-semibold tracking-[-0.03em]">ResolveX vs {c.name}</p>
                <p className="mt-2 line-clamp-3 text-[14px] text-ink-2">{c.what}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1 text-[13.5px]">Read the comparison <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-20 md:px-8">
          <h2 className="display text-[40px] md:text-[56px]"><SetType text="What ResolveX includes" /></h2>
          <p className="mt-3 max-w-2xl text-[15px] text-muted">We only list what ResolveX does. For what other tools include, see each comparison — we describe them from their own public pages.</p>
          <ul className="mt-8 border-t border-ink">
            {MATRIX.map(([label, yes]) => (
              <li key={label} className="flex items-center justify-between border-b border-line py-4 text-[16px]">
                <span>{label}</span>
                {yes ? <Check className="size-5 text-moss" /> : <Minus className="size-5 text-faint" />}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap items-center gap-4 text-[13px] text-muted">
            <Image src="/logos/zoom.svg" alt="" width={18} height={18} /> <Image src="/logos/googlemeet.svg" alt="" width={18} height={18} /> <Image src="/logos/microsoft_teams.svg" alt="" width={18} height={18} /> Works with Zoom, Google Meet, Teams and Webex calls — recorded on your Mac.
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
