import { NextResponse } from "next/server";
import { z } from "zod";
import { embed, toPgVector } from "@/lib/ai/openrouter";
import { searchMemory } from "@/lib/memory/search";
import { HttpError, errorResponse } from "@/lib/server/http";
import { requireContext, type RequestContext } from "@/lib/server/context";
import { parseWhen, stripWhen } from "@/lib/text/dates";
import { listInbox } from "@/lib/inbox-closer/list";
import { draftReply } from "@/lib/inbox-closer/draft";
import { emit } from "@/lib/linked/webhooks";

/**
 * ResolveX as an MCP server (Streamable HTTP, JSON responses).
 * Lets the user's own AI — Claude Code, Claude Desktop, Cursor, VS Code —
 * search their meetings and notes and add tasks/reminders. The reasoning
 * happens in the user's AI, so these calls cost ResolveX almost nothing.
 * Auth: a personal token from Settings → Devices (Bearer rxd_…).
 */
export const maxDuration = 60;

const PROTOCOL = "2025-06-18";

const TOOLS = [
  {
    name: "search_memory",
    description: "Search the user's ResolveX memory (meetings, voice notes, notes, documents, decisions, commitments). Returns source-linked excerpts with dates and timestamps. Use this before answering questions about the user's past work.",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "What to look for, in natural language" }, limit: { type: "number", description: "Max results (default 8)" } }, required: ["query"] },
    annotations: { readOnlyHint: true },
  },
  {
    name: "list_recent_meetings",
    description: "List the user's recent meetings and recordings with their AI summaries.",
    inputSchema: { type: "object", properties: { days: { type: "number", description: "Look back this many days (default 14)" } } },
    annotations: { readOnlyHint: true },
  },
  {
    name: "get_capture",
    description: "Get one meeting/note/document by id: summary, decisions, action items and transcript.",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    annotations: { readOnlyHint: true },
  },
  {
    name: "list_tasks",
    description: "List the user's open tasks and commitments (and AI-suggested ones awaiting review).",
    inputSchema: { type: "object", properties: { include_suggested: { type: "boolean" } } },
    annotations: { readOnlyHint: true },
  },
  {
    name: "create_task",
    description: "Add a task to the user's ResolveX task list. Natural-language due dates like 'Friday 3pm' are resolved in the user's time zone.",
    inputSchema: { type: "object", properties: { title: { type: "string" }, due: { type: "string" } }, required: ["title"] },
  },
  {
    name: "create_reminder",
    description: "Schedule a reminder notification for the user. 'when' is natural language, e.g. 'tomorrow 9am'.",
    inputSchema: { type: "object", properties: { title: { type: "string" }, when: { type: "string" } }, required: ["title", "when"] },
  },
  {
    name: "save_memory",
    description: "Save a fact or preference the user explicitly asked to remember.",
    inputSchema: { type: "object", properties: { content: { type: "string" } }, required: ["content"] },
  },
  {
    name: "list_inbox_followups",
    description: "List the user's open email loops from Inbox Closer: replies they owe and people who owe them a reply, with the person, subject, quote and why it matters.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
  },
  {
    name: "draft_reply",
    description: "Write a reply draft for one Inbox Closer item (id from list_inbox_followups). The draft waits in ResolveX for the user to review and send; nothing is sent. Uses one AI request from the user's ResolveX plan.",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
  },
  {
    name: "get_booking_link",
    description: "Get the user's Booked scheduling link to share when someone wants to set up a meeting.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true },
  },
] as const;

type Rpc = { jsonrpc: "2.0"; id?: string | number | null; method: string; params?: Record<string, unknown> };

const text = (value: unknown) => ({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] });

async function callTool(ctx: RequestContext, name: string, args: Record<string, unknown>) {
  switch (name) {
    case "search_memory": {
      const { query, limit } = z.object({ query: z.string().min(1).max(500), limit: z.number().int().min(1).max(20).optional() }).parse(args);
      const results = await searchMemory(ctx, query, { limit: limit ?? 8 });
      if (!results.length) return text("No matching memories. Tell the user nothing relevant was found rather than guessing.");
      return text(
        results.map((r) => ({
          ref: r.ref,
          source: r.title,
          kind: r.kind,
          date: r.occurredAt,
          timestamp_ms: r.startMs,
          speaker: r.speaker,
          excerpt: r.excerpt.slice(0, 1200),
          unconfirmed_ai_inference: r.memoryId ? !r.confirmed : undefined,
          capture_id: r.captureId,
        })),
      );
    }
    case "list_recent_meetings": {
      const days = Math.min(Math.max(Number(args.days ?? 14), 1), 90);
      const { data } = await ctx.db
        .from("captures")
        .select("id,title,kind,summary,occurred_at,duration_seconds")
        .eq("workspace_id", ctx.workspaceId)
        .in("kind", ["meeting", "recording", "voice_note"])
        .gte("occurred_at", new Date(Date.now() - days * 86_400_000).toISOString())
        .order("occurred_at", { ascending: false })
        .limit(30);
      return text(data ?? []);
    }
    case "get_capture": {
      const { id } = z.object({ id: z.string().uuid() }).parse(args);
      const { data } = await ctx.db
        .from("captures")
        .select("id,title,kind,summary,insights,content,occurred_at")
        .eq("workspace_id", ctx.workspaceId)
        .eq("id", id)
        .maybeSingle();
      if (!data) return { ...text("Not found."), isError: true };
      return text({ ...data, content: data.content.slice(0, 30_000) });
    }
    case "list_tasks": {
      const statuses = args.include_suggested ? ["open", "suggested"] : ["open"];
      const { data } = await ctx.db
        .from("tasks")
        .select("id,title,status,due_at,is_commitment,owner_name")
        .eq("workspace_id", ctx.workspaceId)
        .in("status", statuses)
        .order("due_at", { ascending: true, nullsFirst: false })
        .limit(100);
      return text(data ?? []);
    }
    case "create_task": {
      const { title, due } = z.object({ title: z.string().min(1).max(500), due: z.string().max(100).optional() }).parse(args);
      const when = due ? parseWhen(due, { timeZone: ctx.timezone }) : null;
      const { data, error } = await ctx.db
        .from("tasks")
        .insert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, title, status: "open", due_at: when?.date.toISOString() ?? null, due_has_time: when?.hasTime ?? false, timezone: ctx.timezone, origin: "action" })
        .select("id,title,due_at")
        .single();
      if (error) throw error;
      await emit(ctx.db, ctx, "task.created", { id: data.id, title: data.title, due_at: data.due_at, source: "ai" });
      return text({ created: data });
    }
    case "create_reminder": {
      const { title, when } = z.object({ title: z.string().min(1).max(300), when: z.string().min(1).max(100) }).parse(args);
      const parsed = parseWhen(when, { timeZone: ctx.timezone });
      if (!parsed) return { ...text(`Couldn't understand the time "${when}". Ask the user for a specific day and time.`), isError: true };
      const { data, error } = await ctx.db
        .from("reminders")
        .insert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, title: stripWhen(title, null), remind_at: parsed.date.toISOString(), timezone: ctx.timezone })
        .select("id,title,remind_at")
        .single();
      if (error) throw error;
      return text({ scheduled: data, timezone: ctx.timezone });
    }
    case "save_memory": {
      const { content } = z.object({ content: z.string().min(2).max(2000) }).parse(args);
      const vector = await embed([content]);
      const { data, error } = await ctx.db
        .from("memories")
        .insert({ workspace_id: ctx.workspaceId, user_id: ctx.userId, kind: "fact", content, status: "confirmed", origin: "user", embedding: toPgVector(vector?.vectors[0]) })
        .select("id,content")
        .single();
      if (error) throw error;
      return text({ saved: data });
    }
    case "list_inbox_followups": {
      const inbox = await listInbox(ctx, { limit: 60 });
      if (!inbox.paid) return text("Inbox Closer is part of ResolveX Pro. The user can upgrade at https://www.getresolvex.com/app/billing.");
      if (!inbox.connected.length) return text("Inbox Closer isn't connected. Tell the user to connect Gmail or Outlook at https://www.getresolvex.com/app/inbox-closer.");
      return text({ summary: inbox.summary, items: inbox.items });
    }
    case "draft_reply": {
      const { id } = z.object({ id: z.string().uuid() }).parse(args);
      const action = await draftReply(ctx, id);
      const payload = (action.payload ?? {}) as { to?: string; subject?: string; body?: string; missing?: string[] };
      return text({ to: payload.to, subject: payload.subject, body: payload.body, missing: payload.missing ?? [], review_and_send: "https://www.getresolvex.com/app/inbox-closer" });
    }
    case "get_booking_link": {
      const { data } = await ctx.db.from("booking_pages").select("handle,enabled").eq("user_id", ctx.userId).maybeSingle();
      if (!data?.enabled) return text("The user has no active booking page. They can set one up at https://www.getresolvex.com/app/booked.");
      return text({ url: `https://www.getresolvex.com/book/${data.handle}` });
    }
    default:
      throw new HttpError(404, `Unknown tool ${name}`, "unknown_tool");
  }
}

async function handle(ctx: RequestContext, message: Rpc) {
  const reply = (result: unknown) => ({ jsonrpc: "2.0", id: message.id ?? null, result });
  const fail = (code: number, msg: string) => ({ jsonrpc: "2.0", id: message.id ?? null, error: { code, message: msg } });
  switch (message.method) {
    case "initialize":
      return reply({
        protocolVersion: (message.params?.protocolVersion as string) || PROTOCOL,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "resolvex", title: "ResolveX memory", version: "2.0.0" },
        instructions: "Use search_memory before answering questions about the user's meetings, decisions or commitments, and cite the source title and date. Never invent memories.",
      });
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS });
    case "tools/call": {
      const name = String(message.params?.name ?? "");
      try {
        return reply(await callTool(ctx, name, (message.params?.arguments as Record<string, unknown>) ?? {}));
      } catch (error) {
        const msg = error instanceof z.ZodError ? `Invalid arguments: ${error.issues[0]?.message}` : error instanceof HttpError ? error.message : "Tool failed.";
        return reply({ ...text(msg), isError: true });
      }
    }
    default:
      if (message.method.startsWith("notifications/")) return null;
      return fail(-32601, `Method not found: ${message.method}`);
  }
}

export async function POST(request: Request) {
  let ctx: RequestContext;
  try {
    ctx = await requireContext(request);
  } catch (error) {
    return errorResponse(error);
  }
  let body: Rpc | Rpc[];
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 });
  }
  const messages = Array.isArray(body) ? body : [body];
  const replies = (await Promise.all(messages.map((m) => handle(ctx, m)))).filter(Boolean);
  if (!replies.length) return new Response(null, { status: 202 });
  return NextResponse.json(Array.isArray(body) ? replies : replies[0], { headers: { "MCP-Protocol-Version": PROTOCOL } });
}

export function GET() {
  return new Response("ResolveX MCP endpoint: POST JSON-RPC with a Bearer token from Settings → Devices.", { status: 405, headers: { Allow: "POST" } });
}
