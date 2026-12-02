import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/** Shared bits for programmatic landing pages (dictation, languages, guides). */
export function AppBadge({ name, logo, size = 40 }: { name: string; logo?: string; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-2xl border border-line bg-card" style={{ width: size + 18, height: size + 18 }}>
      {logo ? (
        <Image src={logo} alt="" width={size} height={size} style={{ width: size * 0.7, height: size * 0.7 }} />
      ) : (
        <span className="font-semibold text-ink-2" style={{ fontSize: size * 0.45 }}>{name.replace(/[^A-Za-z]/g, "").slice(0, 1)}</span>
      )}
    </span>
  );
}

export function BeforeAfterText({ spoken, written }: { spoken: string; written: string }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="rounded-[22px] border border-line bg-card p-6">
        <p className="label">What you say</p>
        <p className="serif mt-3 text-[20px] leading-snug text-muted italic">“{spoken}”</p>
      </div>
      <div className="rounded-[22px] border border-ink bg-ink p-6 text-paper">
        <p className="label !text-[#9aa7bd]">What gets typed</p>
        <p className="mt-3 text-[17px] leading-relaxed whitespace-pre-line">{written}</p>
      </div>
    </div>
  );
}

export function LinkChips({ title, items }: { title: string; items: { label: string; href: string }[] }) {
  return (
    <section className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-5 py-14 md:px-8">
        <p className="label">{title}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {items.map((o) => (
            <Link key={o.href} href={o.href} className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[14px] transition-colors hover:border-ink">
              {o.label} <ArrowUpRight className="size-3.5" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StartCta({ label = "Start free — no card" }: { label?: string }) {
  return (
    <div className="mt-10 flex flex-col gap-3 sm:flex-row">
      <Link href="/signup" className="rounded-full bg-signal px-7 py-4 text-center text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5">{label}</Link>
      <Link href="/download" className="rounded-full border border-ink px-7 py-4 text-center text-[16px] font-medium transition-colors hover:bg-ink hover:text-paper">Download for Mac</Link>
    </div>
  );
}
