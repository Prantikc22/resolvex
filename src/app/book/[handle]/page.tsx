import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { BookingWidget } from "@/components/booked/BookingWidget";
import { createAdminClient } from "@/lib/supabase/admin";
import { pageByHandle } from "@/lib/booked/book";

type Props = { params: Promise<{ handle: string }> };

async function load(handle: string) {
  const db = createAdminClient();
  const page = await pageByHandle(db, handle);
  if (!page || !page.enabled) return null;
  const { data: owner } = await db.from("profiles").select("full_name").eq("user_id", page.user_id).maybeSingle();
  return { page, ownerName: owner?.full_name ?? page.handle };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).handle);
  if (!data) return { title: "Booking page not found", robots: { index: false } };
  return { title: `Book time with ${data.ownerName}`, description: data.page.intro ?? `Pick a time that works for you to meet ${data.ownerName}.`, robots: { index: false, follow: false } };
}

export default async function BookingPage({ params }: Props) {
  const data = await load((await params).handle);
  if (!data) notFound();
  const { page, ownerName } = data;
  return (
    <div className="min-h-dvh bg-paper-2">
      <div className="mx-auto grid max-w-[1080px] gap-6 px-4 py-8 md:grid-cols-[320px_1fr] md:px-6 md:py-14">
        <aside className="rounded-[26px] bg-ink p-7 text-paper md:sticky md:top-10 md:self-start">
          <span className="grid size-14 place-items-center rounded-2xl bg-signal text-[22px] font-semibold">{ownerName.slice(0, 1).toUpperCase()}</span>
          <p className="mt-5 text-[14px] text-[#9aa7bd]">{ownerName}</p>
          <h1 className="mt-1 text-[30px] font-semibold leading-tight tracking-[-0.03em]">{page.title || "Let's find a time"}</h1>
          {page.intro && <p className="mt-3 text-[15px] leading-relaxed text-[#c4cede]">{page.intro}</p>}
          <p className="mt-6 text-[13px] text-[#9aa7bd]">Times shown in your time zone. The invite comes with a video link.</p>
        </aside>
        <BookingWidget handle={page.handle} durations={page.durations} ownerName={ownerName} />
      </div>
      <p className="pb-10 text-center text-[12.5px] text-muted">
        <Link href="/booked?ref=booking-page" className="inline-flex items-center gap-1.5 hover:text-ink">Scheduling by <Logo size="sm" className="[&_svg]:size-5" /> Booked</Link>
      </p>
    </div>
  );
}
