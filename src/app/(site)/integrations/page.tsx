import type { Metadata } from "next";
import Image from "next/image";
import { SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { integrationCatalog } from "@/lib/integrations/catalog";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({ title: "Integrations — Gmail, Google Calendar, Outlook, Slack, Todoist", description: "Connect your own accounts so ResolveX can send approved follow-ups, create events and post updates. Least-privilege access, disconnect any time.", path: "/integrations" });

export default function IntegrationsPage() {
  const groups: [string, typeof integrationCatalog][] = [
    ["Available now", integrationCatalog.filter((a) => a.status === "available")],
    ["Planned", integrationCatalog.filter((a) => a.status !== "available")],
  ];
  return (
    <>
      <section className="mx-auto max-w-[1240px] px-5 pt-20 pb-14 md:px-8">
        <p className="label">Integrations</p>
        <h1 className="display mt-5 max-w-4xl text-[56px] md:text-[96px]"><SetType text="Your tools. Your accounts." italic={["Your", "accounts."]} /></h1>
        <p className="mt-6 max-w-2xl text-[18px] text-ink-2">ResolveX doesn&apos;t replace your inbox or calendar — it works through them, only after you approve each action. You sign in on each provider&apos;s own page and can disconnect at any time.</p>
        <p className="mt-4 max-w-2xl text-[14px] text-muted">Dictation and Smart Paste work in every Mac app without any integration.</p>
      </section>
      {groups.map(([label, apps]) => (
        <section key={label} className="mx-auto max-w-[1240px] px-5 pb-16 md:px-8">
          <p className="label">{label}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {apps.map((app) => (
              <div key={app.slug} className="rounded-2xl border border-line bg-card p-6">
                <div className="flex items-center gap-3">
                  <Image src={app.logo} alt={`${app.name} logo`} width={36} height={36} className={app.status === "available" ? "" : "opacity-60 grayscale"} />
                  <div>
                    <p className="text-[17px] font-medium">{app.name}</p>
                    <p className="text-[12.5px] text-muted">{app.category}</p>
                  </div>
                </div>
                {app.actions.length > 0 && <ul className="mt-5 space-y-1.5 text-[14px] text-ink-2">{app.actions.map((a) => <li key={a}>· {a}</li>)}</ul>}
                <p className="mt-4 text-[12.5px] text-muted">{app.scopes}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
      <FinalCta />
    </>
  );
}
