import { NextResponse } from "next/server";
import { requireContext } from "@/lib/server/context";
import { syncConnections } from "@/lib/integrations/sync";
import { audit } from "@/lib/server/analytics";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const toolkit = url.searchParams.get("toolkit") ?? "";
  const failed = url.searchParams.get("status") === "failed";
  try {
    const ctx = await requireContext(request);
    await syncConnections(ctx);
    if (!failed) await audit(ctx.db, { workspaceId: ctx.workspaceId, userId: ctx.userId, action: "integration.connected", target: toolkit });
  } catch (error) {
    console.warn("[integrations] callback", (error as Error).message);
  }
  const back = url.searchParams.get("return");
  const page = back && ["/app/inbox-closer", "/app/booked", "/app/linked"].includes(back) ? back : "/app/integrations";
  return NextResponse.redirect(new URL(`${page}?${failed ? "failed" : "connected"}=${encodeURIComponent(toolkit)}`, url.origin));
}
