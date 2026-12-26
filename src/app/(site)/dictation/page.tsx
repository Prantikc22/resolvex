import type { Metadata } from "next";
import Link from "next/link";
import { AppBadge, StartCta } from "@/components/marketing/Landing";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { categories, dictationApps, type AppCategory } from "@/lib/landing/apps";
import { languages } from "@/lib/landing/languages";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { SetType } from "@/components/marketing/Reveal";

export const metadata: Metadata = pageMetadata({
  title: "Voice dictation in every Mac app",
  description: "ResolveX lets you talk instead of type in Gmail, Slack, Notion, ChatGPT, Cursor and any other Mac app — in 50+ languages. Clean text, no filler words.",
  path: "/dictation",
  keywords: ["dictation app for Mac", "voice typing in any app", "speech to text Mac", "AI dictation"],
});

export default function DictationHub() {
  const groups = Object.keys(categories) as AppCategory[];
  return (
    <>
      <JsonLd data={[breadcrumbLd([["Dictation", "/dictation"]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-14 md:px-8">
        <p className="label">Dictation</p>
        <h1 className="display mt-5 max-w-4xl text-[46px] md:text-[84px]"><SetType text="If you can type there, you can talk there." now /></h1>
        <p className="mt-6 max-w-2xl text-[19px] leading-relaxed text-ink-2">ResolveX works in any app on your Mac with a text field. Here are guides for the ones people use most.</p>
        <StartCta />
      </section>
      {groups.map((g) => {
        const apps = dictationApps.filter((a) => a.category === g);
        if (!apps.length) return null;
        return (
          <section key={g} className="border-t border-line">
            <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8">
              <p className="label">{categories[g].label}</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {apps.map((a) => (
                  <Link key={a.slug} href={`/dictation/${a.slug}`} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-ink">
                    <AppBadge name={a.name} logo={a.logo} size={26} />
                    <span className="text-[15.5px] font-medium">{a.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );
      })}
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-12 md:px-8">
          <p className="label">Languages</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {languages.map((l) => (
              <Link key={l.slug} href={`/languages/${l.slug}`} className="rounded-full border border-line px-4 py-2 text-[14px] transition-colors hover:border-ink">{l.name}</Link>
            ))}
          </div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
