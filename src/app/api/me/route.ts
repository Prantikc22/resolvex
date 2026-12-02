import { z } from "zod";
import { json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { usageSummary } from "@/lib/server/usage";

export const GET = route(async (_request, ctx) => {
  const [{ data: workspaces }, usage, { data: profile }] = await Promise.all([
    ctx.db
      .from("workspace_members")
      .select("role,workspaces(id,name,kind,plan)")
      .eq("user_id", ctx.userId),
    usageSummary(ctx),
    ctx.db.from("profiles").select("onboarding").eq("user_id", ctx.userId).maybeSingle(),
  ]);
  return json({
    user: { id: ctx.userId, email: ctx.email, name: ctx.fullName, timezone: ctx.timezone },
    workspace: { id: ctx.workspaceId, role: ctx.role, plan: ctx.plan },
    workspaces: (workspaces ?? []).map((w) => ({ role: w.role, ...(Array.isArray(w.workspaces) ? w.workspaces[0] : w.workspaces) })),
    preferences: ctx.preferences,
    onboarding: profile?.onboarding ?? {},
    usage,
  });
});

const patchSchema = z.object({
  fullName: z.string().trim().min(1).max(120).optional(),
  timezone: z.string().min(1).max(64).optional(),
  defaultWorkspaceId: z.string().uuid().optional(),
  onboarding: z.record(z.string(), z.unknown()).optional(),
  preferences: z
    .object({
      writing_mode: z.enum(["natural", "polished", "concise", "professional"]).optional(),
      transcription_engine: z.enum(["auto", "local", "cloud"]).optional(),
      remove_fillers: z.boolean().optional(),
      memory_suggestions: z.enum(["ask", "always", "never"]).optional(),
      save_dictation_history: z.boolean().optional(),
      retain_audio_days: z.number().int().min(0).max(365).optional(),
      language: z.string().max(16).optional(),
    })
    .optional(),
});

export const PATCH = route(async (request, ctx) => {
  const body = await parseJson(request, patchSchema);
  if (body.timezone) {
    try {
      new Intl.DateTimeFormat("en-US", { timeZone: body.timezone });
    } catch {
      return json({ error: "Unknown time zone." }, 400);
    }
  }
  const { data: current } = await ctx.db
    .from("profiles")
    .select("preferences,onboarding")
    .eq("user_id", ctx.userId)
    .single();
  if (body.defaultWorkspaceId) {
    const { data: member } = await ctx.db
      .from("workspace_members")
      .select("workspace_id")
      .eq("user_id", ctx.userId)
      .eq("workspace_id", body.defaultWorkspaceId)
      .maybeSingle();
    if (!member) return json({ error: "Not a member of that workspace." }, 403);
  }
  const { error } = await ctx.db
    .from("profiles")
    .update({
      ...(body.fullName ? { full_name: body.fullName } : {}),
      ...(body.timezone ? { timezone: body.timezone } : {}),
      ...(body.defaultWorkspaceId ? { default_workspace_id: body.defaultWorkspaceId } : {}),
      ...(body.preferences ? { preferences: { ...(current?.preferences ?? {}), ...body.preferences } } : {}),
      ...(body.onboarding ? { onboarding: { ...(current?.onboarding ?? {}), ...body.onboarding } } : {}),
    })
    .eq("user_id", ctx.userId);
  if (error) throw error;
  return json({ ok: true });
});
