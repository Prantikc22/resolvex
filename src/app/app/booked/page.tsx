"use client";

import Image from "next/image";
import { useState } from "react";
import { CalendarCheck2, Copy, ExternalLink, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge, Button, Card, ErrorNote, Field, Input, PageHeader, Skeleton, Textarea, Toggle } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { cn } from "@/lib/utils";

const DAYS = [["mon", "Mon"], ["tue", "Tue"], ["wed", "Wed"], ["thu", "Thu"], ["fri", "Fri"], ["sat", "Sat"], ["sun", "Sun"]] as const;
type Day = (typeof DAYS)[number][0];
type Page = {
  handle: string;
  title: string | null;
  intro: string | null;
  durations: number[];
  buffer_minutes: number;
  min_notice_hours: number;
  horizon_days: number;
  hours: Partial<Record<Day, [string, string][]>>;
  timezone: string;
  enabled: boolean;
};
type Booking = { id: string; start_at: string; end_at: string; guest_name: string; guest_email: string; note: string | null };
type Data = { page: Page | null; suggestedHandle: string; bookings: Booking[]; calendar: string | null; timezone: string };

const DEFAULT_HOURS: Page["hours"] = { mon: [["09:00", "17:00"]], tue: [["09:00", "17:00"]], wed: [["09:00", "17:00"]], thu: [["09:00", "17:00"]], fri: [["09:00", "17:00"]] };

export default function BookedPage() {
  const { data, error, loading, reload } = useApi<Data>("/api/booked");
  if (error) return <ErrorNote message={error.message} onRetry={reload} />;
  if (loading || !data) return <Skeleton className="h-96" />;
  return <Editor key={data.page?.handle ?? "new"} data={data} reload={reload} />;
}

function Editor({ data, reload }: { data: Data; reload: () => Promise<void> | void }) {
  const [page, setPage] = useState<Page>(
    data.page ?? { handle: data.suggestedHandle, title: "Let's find a time", intro: null, durations: [30], buffer_minutes: 10, min_notice_hours: 4, horizon_days: 14, hours: DEFAULT_HOURS, timezone: data.timezone, enabled: true },
  );
  const [saving, setSaving] = useState(false);
  const [bookings, setBookings] = useState(data.bookings);
  const origin = typeof window !== "undefined" ? window.location.origin : "https://www.getresolvex.com";
  const link = `${origin}/book/${page.handle}`;
  const zones = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [page.timezone];

  const connect = async (slug: "googlecalendar" | "outlook") => {
    try {
      const { redirectUrl } = await api<{ redirectUrl: string }>(`/api/integrations/${slug}?return=/app/booked`, { method: "POST" });
      window.location.assign(redirectUrl);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      await api("/api/booked", { method: "PUT", json: { ...page, title: page.title || null, intro: page.intro || null } });
      toast.success(data.page ? "Booking page saved" : "Your booking page is live");
      void reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const setDay = (day: Day, on: boolean) => setPage({ ...page, hours: { ...page.hours, [day]: on ? page.hours[day] ?? [["09:00", "17:00"]] : [] } });
  const setTime = (day: Day, i: 0 | 1, value: string) => {
    const current = page.hours[day]?.[0] ?? ["09:00", "17:00"];
    const next: [string, string] = i === 0 ? [value, current[1]] : [current[0], value];
    setPage({ ...page, hours: { ...page.hours, [day]: [next] } });
  };

  const cancel = async (b: Booking) => {
    if (!confirm(`Cancel the meeting with ${b.guest_name}? They'll get a cancellation from your calendar.`)) return;
    try {
      await api(`/api/booked/bookings/${b.id}`, { method: "DELETE" });
      setBookings(bookings.filter((x) => x.id !== b.id));
      toast("Booking cancelled");
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Booked" title={<>Let people book you, <span className="serif font-normal italic">without the back-and-forth.</span></>}>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-2">One link with your real free times from your calendar. When someone picks a slot, the invite with a video link lands on both calendars.</p>
      </PageHeader>

      {!data.calendar && (
        <Card className="mb-6 flex flex-col gap-4 bg-signal-wash p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[17px] font-semibold">Connect your calendar first</p>
            <p className="mt-1 text-[14px] text-ink-2">Booked reads only when you&apos;re busy, never the details of your events.</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => connect("googlecalendar")}><Image src="/logos/googlecalendar.svg" alt="" width={18} height={18} /> Google Calendar</Button>
            <Button variant="secondary" onClick={() => connect("outlook")}><Image src="/logos/outlook.svg" alt="" width={18} height={18} /> Outlook</Button>
          </div>
        </Card>
      )}

      {data.page && (
        <Card className="mb-6 flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[13px] text-muted"><CalendarCheck2 className="size-4" /> Your booking link {page.enabled ? <Badge tone="moss">Live</Badge> : <Badge>Paused</Badge>}</p>
            <p className="mt-1 truncate text-[17px] font-medium">{link.replace(/^https?:\/\//, "")}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => navigator.clipboard.writeText(link).then(() => toast.success("Link copied"))}><Copy className="size-4" /> Copy</Button>
            <a href={link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-[14px] hover:border-ink"><ExternalLink className="size-4" /> Preview</a>
          </div>
        </Card>
      )}

      <div className="grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1.3fr_1fr]">
        <Card className="space-y-5 p-6">
          <Field label="Link name" hint={`getresolvex.com/book/${page.handle || "…"}`}>
            <Input value={page.handle} onChange={(e) => setPage({ ...page, handle: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} />
          </Field>
          <Field label="Title">
            <Input value={page.title ?? ""} onChange={(e) => setPage({ ...page, title: e.target.value })} placeholder="Let's find a time" />
          </Field>
          <Field label="A line for your guests" hint="Optional">
            <Textarea rows={2} value={page.intro ?? ""} onChange={(e) => setPage({ ...page, intro: e.target.value })} placeholder="30 minutes to talk through your project." />
          </Field>
          <Field label="Meeting lengths">
            <div className="flex flex-wrap gap-2">
              {[15, 20, 30, 45, 60, 90].map((d) => {
                const on = page.durations.includes(d);
                return (
                  <button key={d} type="button" onClick={() => setPage({ ...page, durations: on ? page.durations.filter((x) => x !== d) : [...page.durations, d].sort((a, b) => a - b).slice(0, 4) })} className={cn("rounded-full border px-3.5 py-1.5 text-[14px]", on ? "border-ink bg-ink text-paper" : "border-line hover:border-ink")}>
                    {d} min
                  </button>
                );
              })}
            </div>
          </Field>
          <Field label="Working hours">
            <div className="space-y-2">
              {DAYS.map(([key, label]) => {
                const range = page.hours[key]?.[0];
                return (
                  <div key={key} className="flex items-center gap-3">
                    <label className="flex w-20 items-center gap-2 text-[14px]">
                      <input type="checkbox" checked={!!range} onChange={(e) => setDay(key, e.target.checked)} /> {label}
                    </label>
                    {range ? (
                      <div className="flex items-center gap-2 text-[14px]">
                        <input type="time" value={range[0]} onChange={(e) => setTime(key, 0, e.target.value)} className="rounded-lg border border-line px-2 py-1" />
                        <span className="text-muted">to</span>
                        <input type="time" value={range[1]} onChange={(e) => setTime(key, 1, e.target.value)} className="rounded-lg border border-line px-2 py-1" />
                      </div>
                    ) : (
                      <span className="text-[13px] text-muted">Unavailable</span>
                    )}
                  </div>
                );
              })}
            </div>
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Gap between meetings">
              <select value={page.buffer_minutes} onChange={(e) => setPage({ ...page, buffer_minutes: Number(e.target.value) })} className="h-11 w-full rounded-xl border border-line bg-card px-3">
                {[0, 5, 10, 15, 30].map((n) => <option key={n} value={n}>{n} min</option>)}
              </select>
            </Field>
            <Field label="Minimum notice">
              <select value={page.min_notice_hours} onChange={(e) => setPage({ ...page, min_notice_hours: Number(e.target.value) })} className="h-11 w-full rounded-xl border border-line bg-card px-3">
                {[1, 2, 4, 12, 24, 48].map((n) => <option key={n} value={n}>{n} h</option>)}
              </select>
            </Field>
            <Field label="Bookable ahead">
              <select value={page.horizon_days} onChange={(e) => setPage({ ...page, horizon_days: Number(e.target.value) })} className="h-11 w-full rounded-xl border border-line bg-card px-3">
                {[7, 14, 21, 30, 60].map((n) => <option key={n} value={n}>{n} days</option>)}
              </select>
            </Field>
          </div>
          <Field label="Your time zone">
            <select value={page.timezone} onChange={(e) => setPage({ ...page, timezone: e.target.value })} className="h-11 w-full rounded-xl border border-line bg-card px-3">
              {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
            </select>
          </Field>
          <Toggle checked={page.enabled} onChange={(v) => setPage({ ...page, enabled: v })} label="Accept bookings" description="Turn off to pause your link without losing your settings." />
          <Button variant="signal" size="lg" loading={saving} disabled={!page.durations.length || page.handle.length < 3} onClick={save}>
            {data.page ? "Save changes" : "Publish my booking page"}
          </Button>
        </Card>

        <section>
          <h2 className="mb-3 text-[17px] font-semibold tracking-[-0.02em]">Upcoming bookings <span className="text-muted">{bookings.length}</span></h2>
          {bookings.length ? (
            <div className="space-y-2.5">
              {bookings.map((b) => (
                <Card key={b.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[15px] font-medium">{b.guest_name}</p>
                      <p className="text-[13px] text-muted">{new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(b.start_at))} · {b.guest_email}</p>
                      {b.note && <p className="mt-1.5 text-[13.5px] text-ink-2">{b.note}</p>}
                    </div>
                    <button onClick={() => cancel(b)} className="grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-brick-wash hover:text-brick" aria-label="Cancel booking"><Trash2 className="size-4" /></button>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-line px-5 py-6 text-[14px] text-muted">No bookings yet. Share your link in your email signature or your next follow-up.</p>
          )}
        </section>
      </div>
    </div>
  );
}
