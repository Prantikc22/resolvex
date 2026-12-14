import { json } from "@/lib/server/http";
import { route } from "@/lib/server/context";
import { cancelBooking } from "@/lib/booked/book";

export const DELETE = route<{ id: string }>(async (_request, ctx, { id }) => json({ booking: await cancelBooking(ctx.db, ctx.userId, id) }));
