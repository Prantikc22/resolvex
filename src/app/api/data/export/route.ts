import { route } from "@/lib/server/context";
import { audit } from "@/lib/server/analytics";

/** Full JSON export of everything this user stored in the workspace. */
export const GET = route(async (_request, ctx) => {
  const ws = ctx.workspaceId;
  const tables = ["captures", "memories", "tasks", "reminders", "entities", "action_plans", "actions", "conversations", "messages", "vocabulary"] as const;
  const out: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    workspace_id: ws,
    user: { id: ctx.userId, email: ctx.email, name: ctx.fullName, timezone: ctx.timezone, preferences: ctx.preferences },
  };
  for (const table of tables) {
    const rows: unknown[] = [];
    for (let from = 0; ; from += 1000) {
      const select = table === "captures" ? "id,kind,title,content,summary,insights,segments,status,duration_seconds,language,source_app,occurred_at,created_at" : table === "memories" ? "id,kind,content,status,origin,source_capture_id,source_quote,created_at" : "*";
      const { data } = await ctx.db.from(table).select(select).eq("workspace_id", ws).range(from, from + 999);
      rows.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
    out[table] = rows;
  }
  await audit(ctx.db, { workspaceId: ws, userId: ctx.userId, action: "data.exported" });
  return new Response(JSON.stringify(out, null, 2), {
    headers: {
      "content-type": "application/json",
      "content-disposition": `attachment; filename="resolvex-export-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
});
