import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";

export const GET = route(async (request, ctx) => {
  const status = new URL(request.url).searchParams.get("status");
  let query = ctx.db
    .from("action_plans")
    .select("id,instruction,summary,evidence,status,created_at,actions(id,kind,title,status,payload,result,error,external,requires_approval,position,updated_at)")
    .eq("workspace_id", ctx.workspaceId)
    .order("created_at", { ascending: false })
    .limit(40);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) throw error;
  return json({
    plans: (data ?? []).map((p) => ({ ...p, actions: [...(p.actions ?? [])].sort((a, b) => a.position - b.position) })),
  });
});
