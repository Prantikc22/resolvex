import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";

/** Team workspaces share the same tenancy model as personal ones. */
export const POST = route(async (request, ctx) => {
  const { name } = await parseJson(request, z.object({ name: z.string().trim().min(1).max(120) }));
  const { data: workspace, error } = await ctx.db
    .from("workspaces")
    .insert({ name, kind: "team", owner_id: ctx.userId })
    .select("id,name,kind,plan")
    .single();
  if (error) throw error;
  const { error: memberError } = await ctx.db
    .from("workspace_members")
    .insert({ workspace_id: workspace.id, user_id: ctx.userId, role: "owner" });
  if (memberError) throw memberError;
  return json({ workspace }, 201);
});
