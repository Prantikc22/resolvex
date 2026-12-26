import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LinkChips, StartCta } from "@/components/marketing/Landing";
import { ShortAnswer } from "@/components/marketing/ShortAnswer";
import { FinalCta } from "@/components/marketing/Sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { getLanguage, languages } from "@/lib/landing/languages";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";
import { SetType } from "@/components/marketing/Reveal";

type Props = { params: Promise<{ lang: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return languages.map((l) => ({ lang: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const l = getLanguage((await params).lang);
  if (!l) return {};
  return pageMetadata({
    title: `${l.name} voice dictation and meeting notes on Mac`,
    description: `Speak ${l.name} and get clean text in any Mac app, plus ${l.name} meeting notes and answers from your own memory. ResolveX — free to start.`,
    path: `/languages/${l.slug}`,
    keywords: [`${l.name} dictation`, `${l.name} speech to text`, `${l.name} voice typing Mac`, `${l.name} meeting transcription`, `${l.name} AI notetaker`],
  });
}

export default async function LanguagePage({ params }: Props) {
  const l = getLanguage((await params).lang);
  if (!l) notFound();
  const english = l.code === "en";
  const faq = [
    { q: `Does ResolveX support ${l.name}?`, a: `Yes. You can dictate in ${l.name} in any Mac app, record ${l.name} meetings and get notes back in ${l.name}. ResolveX detects the language automatically, or you can pin ${l.name} in the Mac app's settings. ${l.note}` },
    { q: "Can I mix languages?", a: "Yes. Speaking with English work terms mixed in is normal, and those terms are kept as you said them. For best accuracy in long recordings, stick mostly to one language." },
    { q: "Does it work on-device?", a: english ? "Yes. On capable Macs, speech recognition can run on-device with Whisper, and English clean-up (filler words, punctuation, corrections) always runs locally." : `Yes. On capable Macs, speech recognition can run on-device with a multilingual Whisper model. Clean-up beyond basic punctuation for ${l.name} uses a quick cloud rewrite.` },
  ];
  return (
    <>
      <JsonLd data={[faqLd(faq), breadcrumbLd([["Languages", "/dictation"], [l.name, `/languages/${l.slug}`]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-14 md:px-8">
        <p className="label">Languages · {l.native}</p>
        <h1 className="display mt-5 max-w-4xl text-[46px] md:text-[84px]"><SetType text={`Speak ${l.name}. Get it written.`} now /></h1>
        <p className="mt-6 max-w-2xl text-[19px] leading-relaxed text-ink-2">
          Dictate in {l.name} into any app on your Mac, record {l.name} meetings without a bot, and ask your memory questions — answers come back in the language you asked in.
        </p>
        <StartCta />
      </section>
      <section className="mx-auto max-w-[1240px] px-5 pb-16 md:px-8">
        <ShortAnswer question={faq[0].q} answer={faq[0].a} />
      </section>
      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-3 px-5 py-16 md:grid-cols-3 md:px-8">
          {[
            ["Dictation", `Hold one key and speak ${l.name}; clean, punctuated text is pasted wherever your cursor is.`],
            ["Meetings", `Record ${l.name} calls on Zoom, Meet or Teams from your Mac. Notes, decisions and action items come back in ${l.name}.`],
            ["Memory", "Ask about anything you've said or heard — in any language you used — and get answers with the source."],
          ].map(([t, b]) => (
            <div key={t} className="rounded-[22px] border border-line bg-card p-6">
              <p className="text-[18px] font-semibold tracking-[-0.02em]">{t}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{b}</p>
            </div>
          ))}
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
      <LinkChips title="Other languages" items={languages.filter((x) => x.slug !== l.slug).map((x) => ({ label: x.name, href: `/languages/${x.slug}` }))} />
      <FinalCta />
    </>
  );
}
