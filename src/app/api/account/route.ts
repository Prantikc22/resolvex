import { z } from "zod";
import { HttpError, json, parseJson } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { getDodo, PRO_STATUSES } from "@/lib/billing/dodo";
import { disconnect } from "@/lib/integrations/composio";

/**
 * Deletes the account. Personal workspaces (and all their data, recordings,
 * memories and integrations) are deleted; shared team workspaces are kept
 * for their other members. Active subscriptions are cancelled first.
 */
export const DELETE = route(async (request, ctx) => {
  const { confirm } = await parseJson(request, z.object({ confirm: z.literal("DELETE") }));
  void confirm;
  const { data: owned } = await ctx.db.from("workspaces").select("id,kind").eq("owner_id", ctx.userId);
  for (const ws of owned ?? []) {
    const { count } = await ctx.db.from("workspace_members").select("user_id", { count: "exact", head: true }).eq("workspace_id", ws.id);
    if (ws.kind === "team" && (count ?? 0) > 1)
      throw new HttpError(409, "Transfer or delete your team workspaces before deleting your account.", "owns_team");
  }
  for (const ws of owned ?? []) {
    const { data: sub } = await ctx.db.from("subscriptions").select("provider_subscription_id,status").eq("workspace_id", ws.id).maybeSingle();
    if (sub?.provider_subscription_id && PRO_STATUSES.has(sub.status)) {
      await getDodo().subscriptions.update(sub.provider_subscription_id, { status: "cancelled" });
    }
    const { data: integrations } = await ctx.db.from("integrations").select("connected_account_id").eq("workspace_id", ws.id);
    for (const i of integrations ?? []) {
      if (i.connected_account_id) await disconnect(i.connected_account_id).catch(() => undefined);
    }
    const { data: folders } = await ctx.db.storage.from("captures").list(ws.id, { limit: 1000 });
    for (const folder of folders ?? []) {
      const { data: files } = await ctx.db.storage.from("captures").list(`${ws.id}/${folder.name}`, { limit: 1000 });
      if (files?.length) await ctx.db.storage.from("captures").remove(files.map((f) => `${ws.id}/${folder.name}/${f.name}`));
    }
    await ctx.db.from("workspaces").delete().eq("id", ws.id);
  }
  const { error } = await ctx.db.auth.admin.deleteUser(ctx.userId);
  if (error) throw error;
  return json({ ok: true });
});
