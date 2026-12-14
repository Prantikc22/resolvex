import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { track } from "@/lib/server/analytics";
import { calendarProvider, DAY_KEYS } from "@/lib/booked/availability";
import { PUBLIC_PAGE_FIELDS } from "@/lib/booked/book";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const schema = z.object({
  handle: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]{2,30}$/, "Use 3–31 letters, numbers or dashes."),
  title: z.string().trim().max(80).nullable().optional(),
  intro: z.string().trim().max(400).nullable().optional(),
  durations: z.array(z.number().int().refine((n) => [15, 20, 30, 45, 60, 90].includes(n))).min(1).max(4),
  buffer_minutes: z.number().int().min(0).max(120),
  min_notice_hours: z.number().int().min(0).max(336),
  horizon_days: z.number().int().min(1).max(60),
  hours: z.record(z.enum(DAY_KEYS), z.array(z.tuple([z.string().regex(TIME), z.string().regex(TIME)])).max(3)),
  timezone: z.string().min(1).max(64),
  enabled: z.boolean(),
});

const RESERVED = new Set(["admin", "api", "app", "book", "booked", "resolvex", "support", "help", "login", "signup", "settings"]);

export const GET = route(async (_request, ctx) => {
  const [{ data: page }, { data: bookings }, provider, { data: profile }] = await Promise.all([
    ctx.db.from("booking_pages").select(PUBLIC_PAGE_FIELDS).eq("user_id", ctx.userId).maybeSingle(),
    ctx.db.from("bookings").select("id,start_at,end_at,guest_name,guest_email,note,status").eq("owner_id", ctx.userId).eq("status", "confirmed").gte("end_at", new Date().toISOString()).order("start_at").limit(50),
    calendarProvider(ctx.db, { user_id: ctx.userId, workspace_id: ctx.workspaceId }),
    ctx.db.from("profiles").select("full_name,email").eq("user_id", ctx.userId).maybeSingle(),
  ]);
  const base = (profile?.full_name ?? profile?.email?.split("@")[0] ?? "me").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 24);
  return json({
    page,
    suggestedHandle: base.length >= 3 ? base : `${base}-meet`,
    bookings: bookings ?? [],
    calendar: provider?.toolkit ?? null,
    timezone: ctx.timezone,
  });
});

export const PUT = route(async (request, ctx) => {
  const body = await parseJson(request, schema);
  if (RESERVED.has(body.handle)) throw new HttpError(400, "That link name is reserved. Try another.", "handle_taken");
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: body.timezone });
  } catch {
    throw new HttpError(400, "Unknown time zone.", "invalid_timezone");
  }
  const { data: taken } = await ctx.db.from("booking_pages").select("user_id").eq("handle", body.handle).neq("user_id", ctx.userId).maybeSingle();
  if (taken) throw new HttpError(409, "That link name is taken. Try another.", "handle_taken");
  const { data: existing } = await ctx.db.from("booking_pages").select("user_id").eq("user_id", ctx.userId).maybeSingle();
  const { data, error } = await ctx.db
    .from("booking_pages")
    .upsert({ ...body, user_id: ctx.userId, workspace_id: ctx.workspaceId, updated_at: new Date().toISOString() }, { onConflict: "user_id" })
    .select(PUBLIC_PAGE_FIELDS)
    .single();
  if (error) throw error;
  if (!existing) await track(ctx.db, { name: "booking_created", userId: ctx.userId, workspaceId: ctx.workspaceId, properties: { setup: true } });
  return json({ page: data });
});
