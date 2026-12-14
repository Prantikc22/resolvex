import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarCheck2, Inbox, Waypoints } from "lucide-react";
import { Reveal, SetType } from "@/components/marketing/Reveal";

const PRODUCTS = [
  {
    href: "/inbox-closer",
    icon: Inbox,
    name: "Inbox Closer",
    title: "Never be the one who forgot to reply.",
    body: "Finds every reply you owe and everyone who went quiet on you, then drafts the answer with the facts from your calls.",
    visual: (
      <div className="space-y-2">
        <div className="flex gap-2">
          <span className="flex-1 rounded-xl bg-white/[0.07] px-3 py-2.5"><span className="block text-[26px] font-semibold tabular-nums leading-none">7</span><span className="text-[11.5px] text-[#9aa7bd]">replies you owe</span></span>
          <span className="flex-1 rounded-xl bg-white/[0.07] px-3 py-2.5"><span className="block text-[26px] font-semibold tabular-nums leading-none">3</span><span className="text-[11.5px] text-[#9aa7bd]">waiting on others</span></span>
        </div>
        <p className="rounded-xl bg-paper px-3 py-2.5 text-[12.5px] text-ink"><span className="font-medium">Dana</span> is waiting on the revised pricing <span className="ml-1 rounded-full bg-signal px-1.5 py-0.5 text-[10px] text-white">Draft ready</span></p>
      </div>
    ),
  },
  {
    href: "/booked",
    icon: CalendarCheck2,
    name: "Booked",
    title: "“Let's find time” becomes a booked meeting.",
    body: "Your real free slots, a booking page with your name on it, and the invite sent the moment someone picks a time.",
    visual: (
      <div className="space-y-2">
        <p className="text-[12px] text-[#9aa7bd]">getresolvex.com/book/sam</p>
        <div className="grid grid-cols-3 gap-1.5">
          {["Tue 10:00", "Tue 14:30", "Wed 09:00", "Wed 16:00", "Thu 11:00", "Fri 10:30"].map((s, i) => (
            <span key={s} className={i === 2 ? "rounded-lg bg-signal px-2 py-2 text-center text-[11.5px] font-medium text-white" : "rounded-lg bg-white/[0.07] px-2 py-2 text-center text-[11.5px]"}>{s}</span>
          ))}
        </div>
      </div>
    ),
  },
  {
    href: "/linked",
    icon: Waypoints,
    name: "Linked",
    title: "Your memory, inside every AI and app you use.",
    body: "Claude and Cursor can search your meetings. Zapier, Make and n8n get a signal the moment a task or decision appears.",
    visual: (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          {["claude", "cursor", "zapier", "make", "n8n"].map((l) => (
            <span key={l} className="grid size-9 place-items-center rounded-xl bg-paper"><Image src={`/logos/${l}.svg`} alt="" width={20} height={20} /></span>
          ))}
        </div>
        <p className="mono rounded-xl bg-white/[0.07] px-3 py-2.5 text-[11.5px] text-[#c4cede]">→ task.created · “Send Dana the pricing”</p>
      </div>
    ),
  },
];

/** Homepage section announcing Inbox Closer, Booked and Linked. */
export function NewProducts() {
  return (
    <section className="bg-ink text-paper">
      <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="label !text-[#9aa7bd]">New in ResolveX</p>
            <h2 className="display mt-4 text-[40px] md:text-[64px]">
              <SetType text="Now it closes the loop in your inbox and calendar too." italic={["inbox", "and", "calendar", "too."]} />
            </h2>
          </div>
          <Reveal delay={0.2}>
            <p className="max-w-sm text-[16px] leading-relaxed text-[#c4cede]">The call, the email, the follow-up meeting. One memory connects them, so nothing you said slips through. All three are included in Pro, with no new subscription.</p>
          </Reveal>
        </div>
        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {PRODUCTS.map((p, i) => (
            <Reveal key={p.href} delay={i * 0.1}>
              <Link href={p.href} className="group flex h-full flex-col rounded-[26px] border border-night-line bg-night-2 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#3a4a6e]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-[14px] font-medium"><span className="grid size-8 place-items-center rounded-lg bg-signal"><p.icon className="size-4" /></span>{p.name}</span>
                  <ArrowUpRight className="size-5 text-[#6b7a94] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-paper" />
                </div>
                <h3 className="mt-6 text-[24px] font-semibold leading-tight tracking-[-0.03em]">{p.title}</h3>
                <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-[#9aa7bd]">{p.body}</p>
                <div className="mt-6">{p.visual}</div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
