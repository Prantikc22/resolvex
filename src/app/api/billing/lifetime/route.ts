import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { lifetimeSeats } from "@/lib/billing/dodo";
import { dodoConfiguration } from "@/lib/billing/provider";

/** Public, honest count of Founding Lifetime seats left. */
export async function GET() {
  try {
    const seats = await lifetimeSeats(createAdminClient());
    return NextResponse.json({ ...seats, available: Boolean(dodoConfiguration().apiKey && dodoConfiguration().lifetimeProductId) }, { headers: { "Cache-Control": "public, max-age=60" } });
  } catch {
    return NextResponse.json({ cap: 500, sold: null, remaining: null, available: false });
  }
}
