import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { executeTool } from "@/lib/integrations/composio";
import { escapeEmailHtml, sendEmail } from "@/lib/email/resend";
import { HttpError } from "@/lib/server/http";
import { availableSlots, calendarProvider, wallClock, type BookingPage } from "@/lib/booked/availability";
import { emit } from "@/lib/linked/webhooks";

export const PUBLIC_PAGE_FIELDS = "user_id,workspace_id,handle,title,intro,durations,buffer_minutes,min_notice_hours,horizon_days,hours,timezone,enabled";

export async function pageByHandle(db: SupabaseClient, handle: string) {
  const { data } = await db.from("booking_pages").select(PUBLIC_PAGE_FIELDS).eq("handle", handle.toLowerCase()).maybeSingle();
  return (data as BookingPage | null) ?? null;
}

function eventId(data: Record<string, unknown>) {
  const nested = (data.response_data ?? data.event ?? data) as Record<string, unknown>;
  return (nested.id as string | undefined) ?? (data.id as string | undefined) ?? null;
}

export async function createBooking(
  db: SupabaseClient,
  page: BookingPage,
  input: { start: string; duration: number; name: string; email: string; note?: string },
) {
  if (!page.durations.includes(input.duration)) throw new HttpError(400, "That meeting length isn't offered.", "invalid_duration");
  const start = Date.parse(input.start);
  if (!Number.isFinite(start)) throw new HttpError(400, "Pick a time first.", "invalid_time");

  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const [{ count: byGuest }, { count: byOwner }] = await Promise.all([
    db.from("bookings").select("id", { count: "exact", head: true }).eq("owner_id", page.user_id).eq("guest_email", input.email.toLowerCase()).gte("created_at", dayAgo),
    db.from("bookings").select("id", { count: "exact", head: true }).eq("owner_id", page.user_id).gte("created_at", dayAgo),
  ]);
  if ((byGuest ?? 0) >= 3 || (byOwner ?? 0) >= 40) throw new HttpError(429, "Too many bookings today. Please try again tomorrow.", "rate_limited");

  // Re-check against a fresh read of the calendar: the slot must still be free.
  const { slots, calendar } = await availableSlots(db, page, input.duration);
  if (!calendar) throw new HttpError(409, "This booking page is paused.", "unavailable");
  const iso = new Date(start).toISOString();
  if (!Object.values(slots).some((list) => list.includes(iso))) throw new HttpError(409, "That time was just taken. Please pick another.", "slot_taken");

  const end = start + input.duration * 60_000;
  const { data: booking, error } = await db
    .from("bookings")
    .insert({ owner_id: page.user_id, workspace_id: page.workspace_id, start_at: iso, end_at: new Date(end).toISOString(), guest_name: input.name, guest_email: input.email.toLowerCase(), note: input.note || null })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") throw new HttpError(409, "That time was just taken. Please pick another.", "slot_taken");
    throw error;
  }

  const { data: owner } = await db.from("profiles").select("full_name,email").eq("user_id", page.user_id).maybeSingle();
  const ownerName = owner?.full_name ?? "ResolveX user";
  const title = `${input.name} <> ${ownerName}`;
  const description = [input.note ? `Note from ${input.name}: ${input.note}` : null, "Booked with ResolveX · getresolvex.com/booked"].filter(Boolean).join("\n\n");
  const provider = await calendarProvider(db, page);
  const ctx = { workspaceId: page.workspace_id, userId: page.user_id };
  try {
    let id: string | null = null;
    if (provider?.toolkit === "outlook") {
      const data = await executeTool({
        ...ctx,
        toolkit: "outlook",
        tool: "OUTLOOK_CALENDAR_CREATE_EVENT",
        arguments: { subject: title, body: description, start_datetime: wallClock(start, "UTC"), end_datetime: wallClock(end, "UTC"), time_zone: "UTC", attendees_info: [input.email], is_online_meeting: true },
      });
      id = eventId(data);
    } else {
      const data = await executeTool({
        ...ctx,
        toolkit: "googlecalendar",
        tool: "GOOGLECALENDAR_CREATE_EVENT",
        arguments: {
          summary: title,
          description,
          start_datetime: wallClock(start, page.timezone),
          timezone: page.timezone,
          event_duration_hour: Math.floor(input.duration / 60),
          event_duration_minutes: input.duration % 60,
          attendees: [input.email],
          send_updates: "all",
          create_meeting_room: true,
        },
      });
      id = eventId(data);
    }
    await db.from("bookings").update({ provider: provider?.toolkit ?? null, event_id: id }).eq("id", booking.id);
  } catch (err) {
    await db.from("bookings").delete().eq("id", booking.id);
    console.error("[booked] event failed", (err as Error).message);
    throw new HttpError(502, "We couldn't add this to the calendar. Please try another time.", "calendar_failed");
  }

  await emit(db, { userId: page.user_id, workspaceId: page.workspace_id }, "booking.created", { booking_id: booking.id, start: iso, end: new Date(end).toISOString(), duration: input.duration, guest_name: input.name, guest_email: input.email.toLowerCase(), note: input.note ?? null });
  if (owner?.email) {
    const when = new Intl.DateTimeFormat("en-US", { timeZone: page.timezone, weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(start));
    await sendEmail({
      to: owner.email,
      subject: `New booking: ${input.name}, ${when}`,
      text: `${input.name} (${input.email}) booked ${input.duration} minutes with you on ${when}.${input.note ? `\n\nNote: ${input.note}` : ""}\n\nIt's on your calendar. Manage bookings: https://www.getresolvex.com/app/booked`,
      html: `<p style="font:15px/1.5 -apple-system,sans-serif"><strong>${escapeEmailHtml(input.name)}</strong> (${escapeEmailHtml(input.email)}) booked ${input.duration} minutes with you on <strong>${escapeEmailHtml(when)}</strong>.</p>${input.note ? `<p style="font:15px/1.5 -apple-system,sans-serif">Note: ${escapeEmailHtml(input.note)}</p>` : ""}<p style="font:15px/1.5 -apple-system,sans-serif">It's on your calendar. <a href="https://www.getresolvex.com/app/booked">Manage bookings</a></p>`,
      idempotencyKey: `booking-${booking.id}`,
    }).catch(() => {});
  }
  return { id: booking.id as string, start: iso, end: new Date(end).toISOString(), ownerName };
}

export async function cancelBooking(db: SupabaseClient, ownerId: string, bookingId: string) {
  const { data: booking } = await db.from("bookings").select("*").eq("id", bookingId).eq("owner_id", ownerId).maybeSingle();
  if (!booking) throw new HttpError(404, "Booking not found.", "not_found");
  if (booking.status === "cancelled") return booking;
  if (booking.event_id && booking.provider) {
    await executeTool({
      workspaceId: booking.workspace_id,
      userId: ownerId,
      toolkit: booking.provider,
      tool: booking.provider === "outlook" ? "OUTLOOK_DELETE_EVENT" : "GOOGLECALENDAR_DELETE_EVENT",
      arguments: booking.provider === "outlook" ? { event_id: booking.event_id } : { event_id: booking.event_id, send_updates: "all" },
    }).catch((err) => console.warn("[booked] delete event failed", (err as Error).message));
  }
  const { data } = await db.from("bookings").update({ status: "cancelled" }).eq("id", bookingId).select("*").single();
  return data;
}
