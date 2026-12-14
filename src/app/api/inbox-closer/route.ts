import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { listInbox } from "@/lib/inbox-closer/list";

export const GET = route(async (_request, ctx) => json(await listInbox(ctx)));
