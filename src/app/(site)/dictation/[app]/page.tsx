import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppBadge, BeforeAfterText, LinkChips, StartCta } from "@/components/marketing/Landing";
import { ShortAnswer } from "@/components/marketing/ShortAnswer";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { categories, dictationApps, getApp } from "@/lib/landing/apps";
import { breadcrumbLd, faqLd, howToLd, pageMetadata } from "@/lib/seo";
import { SetType } from "@/components/marketing/Reveal";

type Props = { params: Promise<{ app: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return dictationApps.map((a) => ({ app: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = getApp((await params).app);
  if (!a) return {};
  return pageMetadata({
    title: `Voice dictation in ${a.name} — talk instead of typing`,
    description: `Dictate ${a.writes} with ResolveX on Mac. Hold one key, speak, and clean text appears in ${a.name} — filler words removed, punctuation added. Free to start.`,
    path: `/dictation/${a.slug}`,
    keywords: [`dictation in ${a.name}`, `voice to text ${a.name}`, `${a.name} speech to text`, `talk to type in ${a.name}`, `${a.name} voice typing Mac`],
  });
}

export default async function DictationAppPage({ params }: Props) {
  const a = getApp((await params).app);
  if (!a) notFound();
  const cat = categories[a.category];
  const steps = [`Open ${a.name} and click where you want to write.`, "Hold the ResolveX shortcut (Right ⌥ by default) and speak naturally.", `Let go — clean text is pasted into ${a.name} and your clipboard is restored.`, `Optional: pick ${a.mode} style, or select text and say how to change it.`];
  const faq = [
    { q: `Does ResolveX work in ${a.name}?`, a: `Yes. On macOS, ResolveX types into any app with a text field, including ${a.name}. It pastes at your cursor and then restores what was on your clipboard. No ${a.name} integration or plugin is needed.` },
    { q: `Which style should I use in ${a.name}?`, a: `${a.mode} works well for ${a.writes}. You can switch styles any time, and filler words are removed in every style.` },
    { q: "Does it work in other languages?", a: "Yes — dictation works in 50+ languages and detects which one you're speaking." },
  ];
  const related = dictationApps.filter((x) => x.slug !== a.slug && x.category === a.category).slice(0, 6);
  const more = dictationApps.filter((x) => x.slug !== a.slug && x.category !== a.category).slice(0, 8);
  return (
    <>
      <JsonLd data={[faqLd(faq), howToLd(`How to dictate in ${a.name}`, steps), breadcrumbLd([["Dictation", "/dictation"], [a.name, `/dictation/${a.slug}`]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-14 md:px-8">
        <div className="flex items-center gap-4">
          <AppBadge name={a.name} logo={a.logo} />
          <p className="label">Dictation · {cat.label}</p>
        </div>
        <h1 className="display mt-6 max-w-4xl text-[46px] md:text-[84px]"><SetType text={`Talk instead of typing in ${a.name}.`} now /></h1>
        <p className="mt-6 max-w-2xl text-[19px] leading-relaxed text-ink-2">
          Hold one key, say what you mean, and clean, punctuated text lands in {a.name}. Use it for {a.writes}. Filler words vanish, “scratch that” works, and nothing is sent until you hit send.
        </p>
        <StartCta />
      </section>
      <section className="mx-auto max-w-[1240px] px-5 pb-16 md:px-8">
        <ShortAnswer question={`Can I use voice dictation in ${a.name}?`} answer={faq[0].a} />
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-8">
          <p className="label">Before and after</p>
          <div className="mt-6"><BeforeAfterText spoken={cat.spoken} written={cat.written} /></div>
          <p className="mt-8 max-w-3xl text-[17px] leading-relaxed text-ink-2">{cat.why}</p>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-16 md:px-8 lg:grid-cols-2">
          <div>
            <h2 className="text-[30px] font-semibold tracking-[-0.03em]">How to dictate in {a.name}</h2>
            <ol className="mt-6 space-y-3">
              {steps.map((s, i) => (
                <li key={s} className="flex gap-4 text-[16px] leading-relaxed"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-[13px] text-paper tabular-nums">{i + 1}</span>{s}</li>
              ))}
            </ol>
          </div>
          <div className="space-y-4">
            <div className="rounded-[22px] border border-line bg-card p-6">
              <p className="label">Tip for {a.name}</p>
              <p className="mt-2 text-[16px] leading-relaxed">{a.tip}</p>
            </div>
            {a.smartPaste && (
              <div className="rounded-[22px] border border-line bg-card p-6">
                <p className="label">Smart Paste in {a.name}</p>
                <p className="mt-2 text-[16px] leading-relaxed">{a.smartPaste}</p>
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="border-t border-line">
        <div className="mx-auto max-w-[1240px] px-5 py-16 md:px-8">
          <h2 className="text-[30px] font-semibold tracking-[-0.03em]">Questions</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {faq.map((f) => (
              <div key={f.q} className="grid gap-2 py-5 md:grid-cols-[1fr_1.4fr]"><dt className="font-medium">{f.q}</dt><dd className="text-ink-2">{f.a}</dd></div>
            ))}
          </dl>
        </div>
      </section>
      <LinkChips title={`More ${cat.label.toLowerCase()} apps`} items={related.map((x) => ({ label: `Dictation in ${x.name}`, href: `/dictation/${x.slug}` }))} />
      <LinkChips title="Also works in" items={[...more.map((x) => ({ label: x.name, href: `/dictation/${x.slug}` })), { label: "All apps", href: "/dictation" }]} />
      <FinalCta />
    </>
  );
}
