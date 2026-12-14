import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { contextForUser } from "@/lib/server/context";
import { scanInbox } from "@/lib/inbox-closer/scan";

export const maxDuration = 300;

/**
 * Daily Inbox Closer scan for paid members, a few people per run. Called
 * every 10 minutes by pg_cron (`npm run inbox:schedule`), so everyone with a
 * connected inbox is scanned once roughly every 24 hours.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = createAdminClient();
  const started = Date.now();
  const { data: connections } = await db
    .from("integrations")
    .select("user_id,workspace_id,workspaces!inner(plan)")
    .eq("status", "active")
    .in("toolkit", ["gmail", "outlook"])
    .in("workspaces.plan", ["pro", "lifetime"])
    .limit(2000);
  const people = [...new Map((connections ?? []).map((c) => [c.user_id as string, c.workspace_id as string])).entries()];
  if (!people.length) return NextResponse.json({ scanned: 0 });

  const since = new Date(Date.now() - 20 * 3600_000).toISOString();
  const { data: recent } = await db.from("inbox_scans").select("user_id").gte("created_at", since).in("user_id", people.map(([u]) => u));
  const done = new Set((recent ?? []).map((r) => r.user_id as string));
  const due = people.filter(([u]) => !done.has(u)).slice(0, 6);

  const report: { user: string; found?: number; error?: string }[] = [];
  for (const [userId, workspaceId] of due) {
    if (Date.now() - started > 200_000) break;
    try {
      const ctx = await contextForUser(userId, workspaceId);
      const result = await scanInbox(ctx, "scheduled");
      report.push({ user: userId.slice(0, 8), found: result.found });
    } catch (error) {
      const message = (error as Error).message.slice(0, 200);
      await db.from("inbox_scans").insert({ workspace_id: workspaceId, user_id: userId, trigger: "scheduled", error: message });
      report.push({ user: userId.slice(0, 8), error: message });
    }
  }
  return NextResponse.json({ scanned: report.length, remaining: Math.max(0, people.length - done.size - report.length), report });
}
