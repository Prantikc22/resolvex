import Image from "next/image";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { worksWith, type Product, type WorksWith as App } from "@/lib/works-with";

function Row({ app, hidden }: { app: App; hidden?: boolean }) {
  return (
    <div aria-hidden={hidden} className="flex items-start gap-3.5 rounded-2xl border border-line bg-card p-4 shadow-[0_14px_30px_-28px_rgba(11,18,32,0.5)]">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-line-2 bg-paper">
        <Image src={app.logo} alt={hidden ? "" : `${app.name} logo`} width={24} height={24} />
      </span>
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-[15px] font-medium">
          {app.name}
          <span className={app.status === "live" ? "mono rounded-full bg-moss-wash px-2 py-0.5 text-[10.5px] text-moss" : "mono rounded-full bg-paper-2 px-2 py-0.5 text-[10.5px] text-muted"}>
            {app.status === "live" ? "live" : "soon"}
          </span>
        </p>
        <p className="mt-0.5 text-[13.5px] leading-snug text-muted">{app.what}</p>
      </div>
    </div>
  );
}

function Lane({ apps, reverse, duration }: { apps: App[]; reverse?: boolean; duration: number }) {
  return (
    <div className="relative h-[560px] overflow-hidden [mask-image:linear-gradient(180deg,transparent,#000_12%,#000_88%,transparent)]">
      <div
        className="flex flex-col gap-3 pb-3 hover:[animation-play-state:paused] motion-reduce:!animate-none"
        style={{ animation: `rx-rise ${duration}s linear infinite${reverse ? " reverse" : ""}` }}
      >
        {[...apps, ...apps].map((app, i) => (
          <Row key={`${app.name}-${i}`} app={app} hidden={i >= apps.length} />
        ))}
      </div>
    </div>
  );
}

/**
 * Two slowly moving columns of the apps ResolveX works with, each saying what
 * it does there. `focus` floats one product's apps to the top.
 */
export function WorksWithColumn({
  focus,
  eyebrow = "Works with",
  title = "Plugged into the apps your day already runs on.",
  italic = ["already", "runs", "on."],
  body = "No new inbox, no new calendar, no new habit. ResolveX works through your own accounts and acts only after you approve.",
}: {
  focus?: Product;
  eyebrow?: string;
  title?: string;
  italic?: string[];
  body?: string;
}) {
  const ordered = focus ? [...worksWith.filter((a) => a.products.includes(focus)), ...worksWith.filter((a) => !a.products.includes(focus))] : worksWith;
  const left = ordered.filter((_, i) => i % 2 === 0);
  const right = ordered.filter((_, i) => i % 2 === 1);
  const live = worksWith.filter((a) => a.status === "live").length;
  return (
    <section className="border-t border-line bg-stone">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-24 md:px-8 lg:grid-cols-[0.9fr_1.3fr] lg:py-28">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="label">{eyebrow}</p>
          <h2 className="display mt-4 text-[40px] md:text-[60px]">
            <SetType text={title} italic={italic} />
          </h2>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-2">{body}</p>
            <div className="mt-8 flex gap-8">
              <div>
                <p className="text-[44px] font-semibold tabular-nums tracking-[-0.04em]">{live}</p>
                <p className="text-[13px] text-muted">apps working today</p>
              </div>
              <div>
                <p className="text-[44px] font-semibold tracking-[-0.04em]">5</p>
                <p className="text-[13px] text-muted">devices, one account</p>
              </div>
            </div>
          </Reveal>
        </div>
        {/* Phones: one column, no motion */}
        <div className="grid gap-3 md:hidden">
          {ordered.slice(0, 8).map((app) => <Row key={app.name} app={app} />)}
        </div>
        <div className="hidden grid-cols-2 gap-3 md:grid">
          <Lane apps={left} duration={46} />
          <Lane apps={right} duration={52} reverse />
        </div>
      </div>
    </section>
  );
}
