import "server-only";
import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { HttpError, errorResponse } from "@/lib/server/http";
import type { PlanId, PlanLimits } from "@/lib/plans";
import { SELF_HOSTED, SELF_HOSTED_LIMIT } from "@/lib/self-host";

export type Preferences = {
  writing_mode?: "natural" | "polished" | "concise" | "professional";
  transcription_engine?: "auto" | "local" | "cloud";
  remove_fillers?: boolean;
  memory_suggestions?: "ask" | "always" | "never";
  save_dictation_history?: boolean;
  retain_audio_days?: number;
  language?: string;
};

export type RequestContext = {
  userId: string;
  email: string | null;
  workspaceId: string;
  role: "owner" | "admin" | "member";
  plan: PlanId;
  limitOverrides: Partial<PlanLimits> | null;
  timezone: string;
  preferences: Preferences;
  fullName: string | null;
  via: "session" | "device";
  deviceId: string | null;
  /**
   * Service-role client. Every query made through it MUST be scoped with
   * `.eq("workspace_id", ctx.workspaceId)` (or by user id). Row-level security
   * is the second line of defence for any direct client access.
   */
  db: SupabaseClient;
};

export const DEVICE_TOKEN_PREFIX = "rxd_";

export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function resolveUser(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.toLowerCase().startsWith("bearer ")
    ? header.slice(7).trim()
    : "";
  const db = createAdminClient();

  if (bearer.startsWith(DEVICE_TOKEN_PREFIX)) {
    const { data: device } = await db
      .from("devices")
      .select("id,user_id,workspace_id,revoked_at,last_seen_at")
      .eq("token_hash", hashToken(bearer))
      .maybeSingle();
    if (!device || device.revoked_at)
      throw new HttpError(401, "This device has been signed out.", "device_revoked");
    // Touch last-seen at most every five minutes.
    if (
      !device.last_seen_at ||
      Date.now() - new Date(device.last_seen_at).getTime() > 300_000
    ) {
      await db
        .from("devices")
        .update({ last_seen_at: new Date().toISOString() })
        .eq("id", device.id);
    }
    return {
      db,
      userId: device.user_id as string,
      email: null as string | null,
      preferredWorkspace: device.workspace_id as string,
      via: "device" as const,
      deviceId: device.id as string,
    };
  }

  if (bearer) {
    // Supabase access token (e.g. from a native client signed in directly).
    const { data } = await db.auth.getUser(bearer);
    if (!data.user) throw new HttpError(401, "Your session has expired.", "unauthenticated");
    return {
      db,
      userId: data.user.id,
      email: data.user.email ?? null,
      preferredWorkspace: request.headers.get("x-workspace-id"),
      via: "session" as const,
      deviceId: null,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new HttpError(401, "Please sign in.", "unauthenticated");
  return {
    db,
    userId: user.id,
    email: user.email ?? null,
    preferredWorkspace: request.headers.get("x-workspace-id"),
    via: "session" as const,
    deviceId: null,
  };
}

export async function requireContext(request: Request): Promise<RequestContext> {
  return buildContext(await resolveUser(request));
}

/** Context for background jobs (cron) acting for one user, no request. */
export async function contextForUser(userId: string, workspaceId?: string | null): Promise<RequestContext> {
  return buildContext({ db: createAdminClient(), userId, email: null, preferredWorkspace: workspaceId ?? null, via: "session", deviceId: null });
}

async function buildContext(user: Awaited<ReturnType<typeof resolveUser>>): Promise<RequestContext> {
  const { db } = user;

  const [{ data: profile }, { data: memberships }] = await Promise.all([
    db
      .from("profiles")
      .select("full_name,email,timezone,default_workspace_id,preferences")
      .eq("user_id", user.userId)
      .maybeSingle(),
    db
      .from("workspace_members")
      .select("workspace_id,role,workspaces(plan,settings)")
      .eq("user_id", user.userId),
  ]);
  if (!memberships?.length)
    throw new HttpError(403, "You are not a member of any workspace.", "no_workspace");

  const wanted =
    user.preferredWorkspace ?? profile?.default_workspace_id ?? null;
  const membership =
    memberships.find((m) => m.workspace_id === wanted) ?? memberships[0];
  const workspace = (Array.isArray(membership.workspaces)
    ? membership.workspaces[0]
    : membership.workspaces) as { plan: PlanId; settings: Record<string, unknown> } | null;

  return {
    userId: user.userId,
    email: user.email ?? profile?.email ?? null,
    workspaceId: membership.workspace_id,
    role: membership.role as RequestContext["role"],
    plan: SELF_HOSTED ? "lifetime" : workspace?.plan ?? "free",
    limitOverrides: SELF_HOSTED
      ? { voice_seconds: SELF_HOSTED_LIMIT, ai_requests: SELF_HOSTED_LIMIT, context_requests: SELF_HOSTED_LIMIT, actions: SELF_HOSTED_LIMIT }
      : (workspace?.settings?.limits as Partial<PlanLimits> | undefined) ?? null,
    timezone: profile?.timezone || "UTC",
    preferences: (profile?.preferences ?? {}) as Preferences,
    fullName: profile?.full_name ?? null,
    via: user.via,
    deviceId: user.deviceId,
    db,
  };
}

type Handler<P> = (
  request: Request,
  ctx: RequestContext,
  params: P,
) => Promise<Response>;

/** Authenticated route wrapper with uniform error handling. */
export function route<P = Record<string, string>>(handler: Handler<P>) {
  return async (
    request: Request,
    segment: { params: Promise<P> },
  ): Promise<Response> => {
    try {
      const ctx = await requireContext(request);
      const params = segment?.params ? await segment.params : ({} as P);
      return await handler(request, ctx, params);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

export function requireAdmin(ctx: RequestContext) {
  if (ctx.role !== "owner" && ctx.role !== "admin")
    throw new HttpError(403, "Only workspace admins can do that.", "forbidden");
}
