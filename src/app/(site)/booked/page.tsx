import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck2, CalendarClock, Check, Link2, Mail, Mic, ShieldCheck, Video } from "lucide-react";
import { FaqList } from "@/components/marketing/FaqList";
import { Reveal, SetType } from "@/components/marketing/Reveal";
import { FinalCta } from "@/components/marketing/Sections";
import { WorksWithColumn } from "@/components/marketing/WorksWith";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Booked — Your Booking Page From Your Real Calendar, Free | ResolveX",
  absoluteTitle: true,
  description:
    "Booked gives you one link with your real free times from Google Calendar or Outlook. Guests pick a slot and the invite with a video link lands on both calendars. And your follow-up emails offer it automatically.",
  path: "/booked",
  keywords: ["booking page", "Calendly alternative", "free scheduling link", "meeting scheduler Google Calendar", "Outlook booking page", "schedule meetings link"],
});

const FAQ = [
  { q: "Is Booked free?", a: "Yes. Every ResolveX plan, including Free, gets a booking page. It's also included in Pro and Founding Lifetime with no extra charge." },
  { q: "Which calendars work?", a: "Google Calendar and Outlook (Microsoft 365 and Outlook.com). Booked reads only when you're busy, never the titles or details of your events." },
  { q: "What do guests get?", a: "A calendar invite from your calendar with a Google Meet or Teams link, sent the moment they book. You also get an email." },
  { q: "Can I stop double-booking?", a: "Booked checks your calendar again at the moment someone books, adds the gap you choose between meetings, and respects your minimum notice. A slot taken a second earlier is refused." },
  { q: "How is this different from Calendly?", a: "Calendly is a separate subscription built only for scheduling. Booked comes with ResolveX, and it's connected to your meetings and inbox: when a call ends with “let's meet next week”, the follow-up email ResolveX drafts already includes your link." },
];

const SLOTS = ["9:00", "9:30", "11:00", "13:30", "14:00", "16:30"];

export default function BookedPage() {
  return (
    <>
      <JsonLd data={[faqLd(FAQ), breadcrumbLd([["Features", "/features"], ["Booked", "/booked"]])]} />
      <section className="mx-auto max-w-[1240px] px-5 pt-16 pb-20 md:px-8 md:pt-24">
        <p className="label flex items-center gap-2"><span className="rounded-full bg-signal px-2 py-0.5 text-[11px] font-medium tracking-normal text-white normal-case">New</span> Booked · free on every plan</p>
        <h1 className="display mt-6 max-w-5xl text-[48px] md:text-[76px] xl:text-[88px]">
          <SetType text="“Let's find time” becomes a booked meeting." accent="a booked meeting." now />
        </h1>
        <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          <Reveal delay={0.3}>
            <p className="max-w-xl text-[18px] leading-relaxed text-ink-2 md:text-[20px]">One link with your real free times. Guests pick a slot, and the invite with a video link lands on both calendars. No back-and-forth, no double-booking, no extra subscription.</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup?next=/app/booked" className="rounded-full bg-signal px-7 py-4 text-center text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5">Get my booking link, free</Link>
              <Link href="#how" className="rounded-full border border-ink px-7 py-4 text-center text-[16px] font-medium transition-colors hover:bg-ink hover:text-paper">How it works</Link>
            </div>
            <ul className="mt-10 space-y-2.5 text-[15px] text-ink-2">
              {["Reads only when you're busy, never event details", "Google Calendar and Outlook", "Your follow-up drafts include the link for you"].map((t) => (
                <li key={t} className="flex items-center gap-2.5"><Check className="size-4 text-moss" /> {t}</li>
              ))}
            </ul>
          </Reveal>
        <Reveal delay={0.4}>
          <div className="rounded-[28px] border border-line bg-card p-5">
            <div className="flex items-center gap-3 border-b border-line-2 pb-4">
              <span className="grid size-11 place-items-center rounded-2xl bg-ink text-[17px] font-semibold text-paper">S</span>
              <div>
                <p className="text-[13px] text-muted">getresolvex.com/book/sam</p>
                <p className="text-[17px] font-semibold">30 minutes with Sam</p>
              </div>
            </div>
            <div className="mt-4 flex gap-2 overflow-hidden">
              {["Tue 16", "Wed 17", "Thu 18", "Fri 19"].map((d, i) => (
                <span key={d} className={i === 1 ? "rounded-2xl border border-signal bg-signal-wash px-4 py-2.5 text-[14px] font-medium" : "rounded-2xl border border-line px-4 py-2.5 text-[14px]"}>{d}</span>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {SLOTS.map((t, i) => (
                <span key={t} className={i === 3 ? "rounded-xl bg-signal py-3 text-center text-[14.5px] font-medium text-white" : "rounded-xl border border-line py-3 text-center text-[14.5px] font-medium"}>{t}</span>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-moss-wash px-4 py-3 text-moss">
              <CalendarCheck2 className="size-5 shrink-0" />
              <p className="text-[14px]"><span className="font-semibold">Booked.</span> Invite with Meet link sent to both calendars.</p>
            </div>
          </div>
        </Reveal>
        </div>
      </section>

      <section id="how" className="surface-forest scroll-mt-20">
        <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
          <p className="label !text-forest-ink">How it works</p>
          <h2 className="display mt-4 max-w-3xl text-[40px] text-paper md:text-[64px]">
            <SetType text="Set it once. Share it everywhere." accent="Share it everywhere." />
          </h2>
          <div className="mt-14 grid gap-4 md:grid-cols-4">
            {[
              { icon: CalendarClock, title: "Connect your calendar", body: "Google Calendar or Outlook. Booked sees only when you're busy." },
              { icon: Link2, title: "Pick your hours", body: "Working hours, meeting lengths, the gap between meetings, minimum notice." },
              { icon: Mail, title: "Share one link", body: "In your signature, your replies, your bio. ResolveX drafts add it for you." },
              { icon: Video, title: "Invites go out", body: "The moment a guest picks a time, both calendars get the invite with a video link." },
            ].map((s, i) => (
              <Reveal key={s.title} delay={i * 0.08}>
                <div className="h-full rounded-[24px] border border-forest-line bg-forest-2 p-6 text-paper">
                  <span className="grid size-11 place-items-center rounded-xl bg-paper text-ink"><s.icon className="size-5" /></span>
                  <h3 className="mt-6 text-[19px] font-semibold tracking-[-0.03em]">{s.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-forest-ink">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-24 md:px-8 md:py-28 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="label">Only ResolveX can do this</p>
            <h2 className="display mt-4 text-[40px] md:text-[60px]">
              <SetType text="The call ends. The next one is already booked." accent="already booked." />
            </h2>
            <Reveal delay={0.2}>
              <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-ink-2">Scheduling tools wait for you to remember to send the link. ResolveX heard “let&apos;s pick this up next week” on the call, so the follow-up it drafts already includes your booking link. You tap Send; they pick a time.</p>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <ol className="relative space-y-4 border-l-2 border-line pl-7">
              {[
                { icon: Mic, when: "Call with Priya", text: "“Let's pick this up next week with the design team.”", tone: "bg-brick text-white" },
                { icon: Mail, when: "ResolveX follow-up draft", text: "“…Here's my link to grab 30 minutes next week: getresolvex.com/book/sam”", tone: "bg-signal text-white" },
                { icon: CalendarCheck2, when: "Two hours later", text: "Priya booked Wednesday 1:30. Invite on both calendars, Meet link included.", tone: "bg-moss text-white" },
              ].map((e) => (
                <li key={e.when} className="relative rounded-2xl border border-line bg-card p-4">
                  <span className={`absolute -left-[45px] top-4 grid size-8 place-items-center rounded-full ${e.tone}`}><e.icon className="size-4" /></span>
                  <p className="text-[12.5px] text-muted">{e.when}</p>
                  <p className="mt-1 text-[15px] leading-snug">{e.text}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-paper-2">
        <div className="mx-auto grid max-w-[1240px] gap-4 px-5 py-20 md:grid-cols-3 md:px-8">
          {[
            { icon: ShieldCheck, title: "Only busy, never details", body: "Booked reads when you're busy. Event titles, guests and notes stay private." },
            { icon: Check, title: "No double-booking", body: "Your calendar is checked again at the moment someone books, with your buffer applied." },
            { icon: CalendarCheck2, title: "Free, for good", body: "A booking page on every plan, including Free. No scheduling subscription to stack on top." },
          ].map((p) => (
            <div key={p.title} className="rounded-[22px] border border-line bg-card p-6">
              <p.icon className="size-5" />
              <p className="mt-4 text-[17px] font-medium">{p.title}</p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-2">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <WorksWithColumn focus="booked" title="Works with the calendar you already live in." accent="already live in." />

      <section className="border-t border-line">
        <div className="mx-auto max-w-[900px] px-5 py-24 md:px-8">
          <p className="label">Questions</p>
          <h2 className="display mt-4 text-[36px] md:text-[52px]"><SetType text="Booked, answered." /></h2>
          <div className="mt-10"><FaqList items={FAQ} /></div>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
