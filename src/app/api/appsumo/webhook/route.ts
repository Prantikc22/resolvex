import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyEvent, verifyWebhook, type AppsumoEvent } from "@/lib/appsumo";

export const dynamic = "force-dynamic";

/**
 * AppSumo license events: purchase, activate, upgrade, downgrade, deactivate,
 * migrate (and subscription events, which change nothing here).
 * Signature and timestamp are checked before the body is read as JSON.
 */
export async function POST(request: Request) {
  const raw = Buffer.from(await request.arrayBuffer());
  if (!verifyWebhook(raw, request.headers.get("x-appsumo-timestamp"), request.headers.get("x-appsumo-signature"))) {
    return NextResponse.json({ success: false, error: "Invalid signature." }, { status: 401 });
  }
  let event: AppsumoEvent;
  try {
    event = JSON.parse(raw.toString("utf8")) as AppsumoEvent;
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON." }, { status: 400 });
  }
  if (!event?.license_key || !event.event) {
    return NextResponse.json({ success: false, error: "Missing license_key or event." }, { status: 400 });
  }
  try {
    await applyEvent(createAdminClient(), event);
  } catch (error) {
    console.error("[appsumo] webhook failed", event.event, event.license_key, (error as Error).message);
    return NextResponse.json({ success: false, error: "Processing failed." }, { status: 500 });
  }
  console.info("[appsumo] webhook", event.event, event.license_key, event.test ? "test" : "live");
  return NextResponse.json({ success: true, event: event.event });
}
