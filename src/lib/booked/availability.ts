import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { executeTool } from "@/lib/integrations/composio";

export type BookingPage = {
  user_id: string;
  workspace_id: string;
  handle: string;
  title: string | null;
  intro: string | null;
  durations: number[];
  buffer_minutes: number;
  min_notice_hours: number;
  horizon_days: number;
  hours: Record<string, [string, string][]>;
  timezone: string;
  enabled: boolean;
};

export const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

/** Offset (ms) of `timeZone` from UTC at the given instant. */
function offsetAt(instant: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(instant));
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second")) - instant;
}

/** Wall-clock date + time in a zone → UTC instant (ms). */
export function zonedToUtc(date: string, time: string, timeZone: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  let result = guess - offsetAt(guess, timeZone);
  result = guess - offsetAt(result, timeZone);
  return result;
}

/** "YYYY-MM-DD" of an instant in a zone. */
export function dateIn(instant: number, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(instant));
}

/** Local wall-clock "YYYY-MM-DDTHH:mm:ss" in a zone (for calendar APIs). */
export function wallClock(instant: number, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(instant));
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}:${g("second")}`;
}

export async function calendarProvider(db: SupabaseClient, page: Pick<BookingPage, "user_id" | "workspace_id">) {
  const { data } = await db
    .from("integrations")
    .select("toolkit,account_label")
    .eq("workspace_id", page.workspace_id)
    .eq("user_id", page.user_id)
    .eq("status", "active")
    .in("toolkit", ["googlecalendar", "outlook"]);
  const rows = data ?? [];
  return rows.find((r) => r.toolkit === "googlecalendar") ?? rows.find((r) => r.toolkit === "outlook") ?? null;
}

type Busy = { start: number; end: number };

/** Busy periods from the owner's calendar, through their own connection. */
async function calendarBusy(db: SupabaseClient, page: BookingPage, from: number, to: number): Promise<Busy[] | null> {
  const provider = await calendarProvider(db, page);
  if (!provider) return null;
  const ctx = { workspaceId: page.workspace_id, userId: page.user_id };
  if (provider.toolkit === "googlecalendar") {
    const data = await executeTool({
      ...ctx,
      toolkit: "googlecalendar",
      tool: "GOOGLECALENDAR_FIND_FREE_SLOTS",
      arguments: { items: ["primary"], time_min: new Date(from).toISOString(), time_max: new Date(to).toISOString(), timezone: "UTC" },
    });
    const calendars = (data.calendars ?? {}) as Record<string, { busy?: { start: string; end: string }[] }>;
    return Object.values(calendars).flatMap((c) => c.busy ?? []).map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }));
  }
  const iso = (n: number) => new Date(n).toISOString().slice(0, 19);
  const data = await executeTool({
    ...ctx,
    toolkit: "outlook",
    tool: "OUTLOOK_GET_SCHEDULE",
    arguments: { schedules: [provider.account_label ?? "me"], startTime: { dateTime: iso(from), timeZone: "UTC" }, endTime: { dateTime: iso(to), timeZone: "UTC" }, availabilityViewInterval: "15" },
  });
  const value = (data.value ?? []) as { scheduleItems?: { status?: string; start?: { dateTime: string }; end?: { dateTime: string } }[] }[];
  return value
    .flatMap((v) => v.scheduleItems ?? [])
    .filter((i) => i.status !== "free" && i.start && i.end)
    .map((i) => ({ start: Date.parse(`${i.start!.dateTime.slice(0, 19)}Z`), end: Date.parse(`${i.end!.dateTime.slice(0, 19)}Z`) }));
}

/**
 * Open start times, grouped by the owner's local date. Working hours come
 * from the page; busy times from the owner's calendar and existing bookings.
 */
export async function availableSlots(db: SupabaseClient, page: BookingPage, duration: number, now = Date.now()) {
  const from = now + page.min_notice_hours * 3_600_000;
  const to = now + page.horizon_days * 86_400_000;
  const [busyCal, { data: booked }] = await Promise.all([
    calendarBusy(db, page, now, to + 86_400_000),
    db.from("bookings").select("start_at,end_at").eq("owner_id", page.user_id).eq("status", "confirmed").gte("end_at", new Date(now).toISOString()),
  ]);
  if (busyCal === null) return { slots: {} as Record<string, string[]>, calendar: false };
  const pad = page.buffer_minutes * 60_000;
  const busy = [...busyCal, ...(booked ?? []).map((b) => ({ start: Date.parse(b.start_at), end: Date.parse(b.end_at) }))].map((b) => ({ start: b.start - pad, end: b.end + pad }));
  const step = Math.min(30, duration) * 60_000;
  const slots: Record<string, string[]> = {};
  for (let day = 0; day <= page.horizon_days; day++) {
    const date = dateIn(now + day * 86_400_000, page.timezone);
    const weekday = DAY_KEYS[new Date(`${date}T12:00:00Z`).getUTCDay()];
    for (const [startTime, endTime] of page.hours[weekday] ?? []) {
      const windowStart = zonedToUtc(date, startTime, page.timezone);
      const windowEnd = zonedToUtc(date, endTime, page.timezone);
      for (let s = windowStart; s + duration * 60_000 <= windowEnd; s += step) {
        const e = s + duration * 60_000;
        if (s < from || s > to) continue;
        if (busy.some((b) => s < b.end && e > b.start)) continue;
        (slots[date] ??= []).push(new Date(s).toISOString());
      }
    }
  }
  for (const key of Object.keys(slots)) slots[key] = [...new Set(slots[key])].sort();
  return { slots, calendar: true };
}
