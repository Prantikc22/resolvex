import { HttpError, json } from "@/lib/server/http";
import { requireAdmin, route } from "@/lib/server/context";
import { getDodo } from "@/lib/billing/dodo";
import { publicAppUrl } from "@/lib/app-url";

/** Dodo's hosted portal: payment method, invoices, cancellation. */
export const POST = route(async (request, ctx) => {
  requireAdmin(ctx);
  const { data } = await ctx.db.from("subscriptions").select("provider_customer_id").eq("workspace_id", ctx.workspaceId).maybeSingle();
  if (!data?.provider_customer_id) throw new HttpError(404, "There's no billing account for this workspace yet.", "no_customer");
  const session = await getDodo().customers.customerPortal.create(data.provider_customer_id, { send_email: false });
  return json({ url: (session as { link?: string }).link ?? null, returnUrl: `${publicAppUrl(request)}/app/billing` });
});
