import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { usageSummary } from "@/lib/server/usage";

export const GET = route(async (_request, ctx) => json(await usageSummary(ctx)));
