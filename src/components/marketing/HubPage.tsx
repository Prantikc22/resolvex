import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ResourcePage } from "@/components/marketing/ResourcePage";

export type HubGroup = {
  title: string;
  items: Array<{ label: string; copy: string; href: string; logo?: string }>;
};

/** Index page that links every page in a keyword cluster. */
export function HubPage({
  eyebrow,
  title,
  copy,
  groups,
}: {
  eyebrow: string;
  title: string;
  copy: string;
  groups: HubGroup[];
}) {
  return (
    <ResourcePage eyebrow={eyebrow} title={title} copy={copy}>
      <section className="bg-white px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-[1180px] space-y-14">
          {groups.map((group) => (
            <div key={group.title}>
              <h2 className="text-3xl font-semibold tracking-[-.04em]">
                {group.title}
              </h2>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex gap-4 rounded-[12px] border border-black/10 bg-[#fafaf8] p-5 hover:border-[#ff5c35]/50"
                  >
                    {item.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.logo}
                        alt=""
                        width={28}
                        height={28}
                        loading="lazy"
                        className="mt-0.5 size-7 shrink-0"
                      />
                    )}
                    <span className="min-w-0">
                      <span className="flex items-center gap-1.5 text-[16px] font-semibold">
                        {item.label}
                        <ArrowRight
                          size={14}
                          className="transition-transform group-hover:translate-x-0.5"
                        />
                      </span>
                      <span className="mt-1 block text-sm leading-relaxed text-[#6b6e75]">
                        {item.copy}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </ResourcePage>
  );
}
