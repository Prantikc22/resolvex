import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { HttpError, errorResponse, json, parseJson } from "@/lib/server/http";
import { availableSlots } from "@/lib/booked/availability";
import { createBooking, pageByHandle } from "@/lib/booked/book";

export const maxDuration = 60;

type Params = { params: Promise<{ handle: string }> };

/** Public: the page's open times for one meeting length. */
export async function GET(request: Request, { params }: Params) {
  try {
    const db = createAdminClient();
    const page = await pageByHandle(db, (await params).handle);
    if (!page || !page.enabled) throw new HttpError(404, "This booking page doesn't exist.", "not_found");
    const requested = Number(new URL(request.url).searchParams.get("duration"));
    const duration = page.durations.includes(requested) ? requested : page.durations[0];
    const { slots, calendar } = await availableSlots(db, page, duration);
    return json({ duration, slots, available: calendar }, { headers: { "Cache-Control": "private, max-age=60" } });
  } catch (error) {
    return errorResponse(error);
  }
}

const schema = z.object({
  start: z.string().datetime(),
  duration: z.number().int().min(5).max(240),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  note: z.string().trim().max(1000).optional(),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

/** Public: book a time. Creates the event in the owner's calendar. */
export async function POST(request: Request, { params }: Params) {
  try {
    const body = await parseJson(request, schema);
    const db = createAdminClient();
    const page = await pageByHandle(db, (await params).handle);
    if (!page || !page.enabled) throw new HttpError(404, "This booking page doesn't exist.", "not_found");
    const booking = await createBooking(db, page, body);
    return json({ booking });
  } catch (error) {
    return errorResponse(error);
  }
}
