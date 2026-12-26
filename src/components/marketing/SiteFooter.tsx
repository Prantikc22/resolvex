import Link from "next/link";
import { GiantWordmark } from "@/components/brand/Logo";
import { SetType } from "@/components/marketing/Reveal";
import { PrivacySettingsButton } from "@/components/privacy/PrivacyPreferences";

const columns: [string, [string, string][]][] = [
  ["Product", [["Inbox Closer", "/inbox-closer"], ["AI dictation", "/features/ai-dictation"], ["AI memory", "/features/ai-memory"], ["Meeting notes", "/features/meeting-notes"], ["Screen assistant", "/features/ai-work-assistant"], ["Actions & follow-ups", "/features/follow-ups"], ["Smart Paste", "/features/smart-paste"]]],
  ["For", [["Founders", "/for/founders"], ["Consultants", "/for/consultants"], ["Managers", "/for/managers"], ["Sales", "/for/sales"], ["Engineers", "/for/engineers"], ["Recruiters", "/for/recruiters"]]],
  ["Compare", [["vs Wispr Flow", "/compare/wispr-flow"], ["vs Inbox Zero", "/compare/inbox-zero"], ["vs Otter.ai", "/compare/otter"], ["vs Granola", "/compare/granola"], ["vs Cluely", "/compare/cluely"], ["vs TwinMind", "/compare/twinmind"], ["All comparisons", "/compare"], ["Alternatives", "/alternatives"]]],
  ["Get started", [["Download the apps", "/download"], ["Pricing", "/pricing"], ["Integrations", "/integrations"], ["Dictation in any app", "/dictation"], ["Guides", "/guides"], ["Free tools", "/tools"], ["Open source", "/open-source"], ["Open web app", "/app"]]],
  ["Trust", [["Privacy & security", "/security"], ["Privacy policy", "/privacy"], ["Terms", "/terms"], ["Refunds", "/refund-policy"], ["Cookies", "/cookie-policy"], ["Acceptable use", "/acceptable-use"], ["Resolutex", "https://resolutexhq.com"]]],
];

export function SiteFooter() {
  return (
    <footer className="overflow-hidden bg-night text-[#d5ddeb]">
      <div className="mx-auto max-w-[1240px] px-5 pt-24 md:px-8">
        <p className="max-w-3xl text-[40px] leading-[1.05] font-semibold tracking-[-0.045em] text-paper md:text-[64px]"><SetType text="Speak it. Remember it. Get it done." accent="Get it done." /></p>
        <div className="mt-20 grid grid-cols-2 gap-10 md:grid-cols-5">
          {columns.map(([title, links]) => (
            <div key={title}>
              <p className="label !text-[#8592ab]">{title}</p>
              <ul className="mt-4 space-y-2.5 text-[14px]">
                {links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="text-[#d5ddeb] transition-colors hover:text-paper">
                      {label}
                    </Link>
                  </li>
                ))}
                {title === "Trust" && <li><PrivacySettingsButton className="text-[#d5ddeb] transition-colors hover:text-paper" /></li>}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-24 max-w-[1400px] px-5 md:px-8">
        <GiantWordmark className="justify-center" />
      </div>
      <div className="mx-auto mt-10 flex max-w-[1240px] flex-col justify-between gap-3 border-t border-night-line px-5 py-6 text-[12px] text-[#8592ab] md:flex-row md:px-8">
        <p>© {new Date().getFullYear()} Resolutex. ResolveX is a product of <a href="https://resolutexhq.com" className="underline decoration-night-line underline-offset-4 hover:text-paper">Resolutex</a>.</p>
        <a href="https://www.opensourcealternatives.to" className="inline-flex opacity-80 transition-opacity hover:opacity-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://www.opensourcealternatives.to/badge-osa.svg" alt="As seen on Open Source Alternatives" width={189} height={14} className="h-auto w-[189px]" loading="lazy" />
        </a>
        <p>Mac · Windows · Web · iPhone · Android</p>
      </div>
    </footer>
  );
}
