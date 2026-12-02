import "server-only";
import { Composio } from "@composio/core";
import { HttpError } from "@/lib/server/http";

/**
 * Users connect their own apps through Composio. ResolveX never stores
 * OAuth tokens; Composio holds them per user and we keep connection metadata.
 */
export { integrationCatalog, catalogApp, type CatalogApp } from "@/lib/integrations/catalog";

let client: Composio | null = null;

export function composioConfigured() {
  return Boolean(process.env.COMPOSIO_API_KEY);
}

export function getComposio() {
  const key = process.env.COMPOSIO_API_KEY;
  if (!key) throw new HttpError(503, "Integrations are not configured on this server.", "integrations_unconfigured");
  if (!client) client = new Composio({ apiKey: key });
  return client;
}

/** Composio entity per (workspace, user): connections are personal. */
export function composioUserId(workspaceId: string, userId: string) {
  return `rx_${workspaceId}_${userId}`;
}

export async function startConnection(options: {
  workspaceId: string;
  userId: string;
  toolkit: string;
  callbackUrl: string;
}) {
  const session = await getComposio().sessions.create(composioUserId(options.workspaceId, options.userId), {
    toolkits: [options.toolkit],
    manageConnections: true,
  });
  const request = await session.authorize(options.toolkit, { callbackUrl: options.callbackUrl });
  if (!request.redirectUrl) throw new HttpError(502, "The app did not return a sign-in link.", "integration_failed");
  return { redirectUrl: request.redirectUrl, requestId: request.id };
}

export async function listConnections(workspaceId: string, userId: string) {
  const response = await getComposio().connectedAccounts.list({
    userIds: [composioUserId(workspaceId, userId)],
    limit: 100,
  });
  return response.items.map((item) => {
    const raw = item as unknown as {
      id: string;
      status?: string;
      toolkit?: { slug?: string };
      createdAt?: string;
    };
    return {
      id: raw.id,
      status: (raw.status ?? "").toUpperCase(),
      toolkit: raw.toolkit?.slug ?? "",
      createdAt: raw.createdAt ?? null,
    };
  });
}

export async function disconnect(accountId: string) {
  await getComposio().connectedAccounts.delete(accountId);
}

export async function executeTool(options: {
  workspaceId: string;
  userId: string;
  toolkit: string;
  tool: string;
  arguments: Record<string, unknown>;
}) {
  const session = await getComposio().sessions.create(composioUserId(options.workspaceId, options.userId), {
    toolkits: [options.toolkit],
    manageConnections: false,
  });
  const result = (await session.execute(options.tool, options.arguments)) as {
    data?: Record<string, unknown>;
    error?: string | null;
    successful?: boolean;
  };
  if (result?.error || result?.successful === false) {
    throw new HttpError(502, `${options.toolkit} reported an error: ${String(result.error ?? "unknown error").slice(0, 200)}`, "integration_error");
  }
  return result?.data ?? {};
}
