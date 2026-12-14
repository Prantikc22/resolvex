import "server-only";
import { chatJson, models } from "@/lib/ai/openrouter";
import { searchMemory, evidenceBlock, type Evidence } from "@/lib/memory/search";
import type { RequestContext } from "@/lib/server/context";
import { recordCost } from "@/lib/server/usage";
import { parseWhen } from "@/lib/text/dates";
import { timeScope } from "@/lib/text/intent";

export type StepKind =
  | "summarize"
  | "draft_email"
  | "create_reminder"
  | "create_task"
  | "create_calendar_event"
  | "send_slack_message"
  | "create_external_task"
  | "draft_agenda"
  | "draft_document";

type PlannedStep = {
  kind: StepKind;
  title?: string;
  text?: string;
  body?: string;
  to?: string | null;
  to_name?: string | null;
  subject?: string;
  when?: string | null;
  due?: string | null;
  start?: string | null;
  duration_minutes?: number;
  attendees?: string[];
  channel?: string | null;
};

type PlannerOutput = {
  understanding?: string;
  sources?: number[];
  steps?: PlannedStep[];
  missing?: string[];
};

const CONTENT_ONLY = new Set<StepKind>(["summarize", "draft_email", "draft_agenda", "draft_document"]);
const EXTERNAL = new Set<StepKind>(["create_calendar_event", "send_slack_message", "create_external_task"]);

async function recentMeetings(ctx: RequestContext, instruction: string) {
  const since = timeScope(instruction, ctx.timezone) ?? new Date(Date.now() - 14 * 86_400_000);
  const { data } = await ctx.db
    .from("captures")
    .select("id,title,kind,summary,insights,occurred_at,content")
    .eq("workspace_id", ctx.workspaceId)
    .in("kind", ["meeting", "recording", "voice_note"])
    .gte("occurred_at", since.toISOString())
    .eq("status", "ready")
    .order("occurred_at", { ascending: false })
    .limit(4);
  return data ?? [];
}

async function pinnedCapture(ctx: RequestContext, captureId: string) {
  const { data } = await ctx.db
    .from("captures")
    .select("id,title,kind,summary,insights,occurred_at,content")
    .eq("workspace_id", ctx.workspaceId)
    .eq("id", captureId)
    .maybeSingle();
  return data;
}

/**
 * Journey 3: "Remember to act". Retrieves evidence, asks the model for a
 * structured plan in ONE call, resolves dates locally in the user's time
 * zone, and stores every step with an explicit lifecycle. Nothing external
 * happens here — only proposals and prepared drafts.
 */
export async function createPlan(ctx: RequestContext, instruction: string, options: { captureId?: string } = {}) {
  const wantsMeeting = /\b(meeting|call|sync|standup|1:1|one-on-one|interview|discussion|conversation)\b/i.test(instruction);
  const [evidence, meetings, pinned, integrations, contacts, bookingPage] = await Promise.all([
    searchMemory(ctx, instruction, { limit: 8 }),
    wantsMeeting && !options.captureId ? recentMeetings(ctx, instruction) : Promise.resolve([]),
    options.captureId ? pinnedCapture(ctx, options.captureId) : Promise.resolve(null),
    ctx.db
      .from("integrations")
      .select("toolkit")
      .eq("workspace_id", ctx.workspaceId)
      .eq("user_id", ctx.userId)
      .eq("status", "active"),
    ctx.db
      .from("entities")
      .select("name,email")
      .eq("workspace_id", ctx.workspaceId)
      .eq("kind", "person")
      .not("email", "is", null)
      .limit(100),
    ctx.db.from("booking_pages").select("handle").eq("user_id", ctx.userId).eq("enabled", true).maybeSingle(),
  ]);
  const bookingLink = bookingPage.data?.handle ? `https://www.getresolvex.com/book/${bookingPage.data.handle}` : null;
  const contactLines = (contacts.data ?? []).map((c) => `${c.name} <${c.email}>`);
  const connected = new Set((integrations.data ?? []).map((r) => r.toolkit as string));

  // Full-document sources first (meetings the user referred to), then chunks.
  const docs = [...(pinned ? [pinned] : []), ...meetings.filter((m) => m.id !== pinned?.id)];
  const sources: Evidence[] = docs.map((d, i) => ({
    ref: i + 1,
    captureId: d.id,
    title: d.title,
    kind: d.kind,
    occurredAt: d.occurred_at,
    startMs: null,
    speaker: null,
    excerpt: d.summary
      ? `Summary: ${d.summary}\nInsights: ${JSON.stringify(d.insights ?? {}).slice(0, 3000)}`
      : (d.content ?? "").slice(0, 6000),
  }));
  for (const e of evidence) {
    if (sources.some((s) => s.captureId === e.captureId && !e.chunkId)) continue;
    sources.push({ ...e, ref: sources.length + 1 });
  }

  const now = new Intl.DateTimeFormat("en-US", { timeZone: ctx.timezone, dateStyle: "full", timeStyle: "short" }).format(new Date());
  const tools = [
    "summarize {title, text}",
    "draft_email {title, to (email address only if it appears in sources, else null), to_name, subject, body}",
    "create_reminder {title, when (natural phrase like 'Friday 9am')}",
    "create_task {title, due (natural phrase or null)}",
    "draft_agenda {title, body}",
    "draft_document {title, body}",
    ...(connected.has("googlecalendar") || connected.has("outlook")
      ? ["create_calendar_event {title, start (natural phrase), duration_minutes, attendees (emails from sources only)}"]
      : []),
    ...(connected.has("slack") ? ["send_slack_message {title, channel (as the user named it), text}"] : []),
    ...(connected.has("todoist") ? ["create_external_task {title, due} — only if the user asks for Todoist"] : []),
  ];

  const result = await chatJson<PlannerOutput>({
    model: models.smart(),
    temperature: 0.2,
    maxTokens: 3000,
    timeoutMs: 90_000,
    messages: [
      {
        role: "system",
        content: `You plan follow-through work for a ResolveX user${ctx.fullName ? ` named ${ctx.fullName}` : ""}. It is ${now} (${ctx.timezone}).
Turn the instruction into concrete steps using ONLY these step kinds:
${tools.map((t) => `- ${t}`).join("\n")}
Return JSON: {"understanding": "one sentence", "sources": [ref numbers you relied on], "steps": [...], "missing": ["what you could not find or need from the user"]}
Rules:
- Base summaries and drafts strictly on SOURCES; cite nothing that isn't there. If the referenced meeting or context is not in SOURCES, say so in "missing" and do not invent content.
- Drafts must be complete and ready to send, in the user's voice, concise.
- Keep dates as natural phrases ("Friday", "tomorrow 3pm"); do not convert to ISO.
- Never claim anything has been sent, scheduled or created.
- Only include steps the user asked for (or that are strictly necessary for them).
- "missing" lists at most 3 short items, only things that block or weaken a step (e.g. a recipient's email address). Leave it empty when nothing important is missing.
- Use an email address only if it appears in SOURCES or KNOWN CONTACTS.${bookingLink ? `\n- When an email needs to set up a meeting ("let's find time", "can we meet"), offer the user's booking link ${bookingLink} instead of asking for times.` : ""}
- Write "understanding" and "missing" in plain, friendly language addressed to the user ("your meeting notes", "your memory"); never mention SOURCES, KNOWN CONTACTS or these instructions.`,
      },
      {
        role: "user",
        content: `SOURCES\n${sources.length ? evidenceBlock(sources, ctx.timezone) : "(none found)"}${
          contactLines.length ? `\n\nKNOWN CONTACTS\n${contactLines.join("\n")}` : ""
        }\n\nINSTRUCTION\n${instruction}`,
      },
    ],
  });
  await recordCost(ctx, {
    feature: "action_plan",
    model: result.model,
    inputTokens: result.inputTokens,
    outputTokens: result.outputTokens,
    costUsd: result.costUsd ?? undefined,
  });

  const output = result.data;
  const used = new Set(output.sources ?? []);
  const cited = sources.filter((s) => used.has(s.ref));
  const seen = new Set<string>();
  const evidenceRows = (cited.length ? cited : sources.slice(0, 3))
    .filter((s) => (seen.has(s.captureId) ? false : (seen.add(s.captureId), true)))
    .map((s) => ({
    ref: s.ref,
    capture_id: s.captureId,
    title: s.title,
    kind: s.kind,
    occurred_at: s.occurredAt,
    quote: s.excerpt.slice(0, 280),
  }));

  const { data: plan, error } = await ctx.db
    .from("action_plans")
    .insert({
      workspace_id: ctx.workspaceId,
      user_id: ctx.userId,
      instruction,
      summary: [output.understanding, ...(output.missing ?? []).map((m) => `Missing: ${m}`)].filter(Boolean).join("\n"),
      evidence: evidenceRows,
    })
    .select("id")
    .single();
  if (error) throw error;

  const primarySource = evidenceRows[0]?.capture_id ?? null;
  const rows = (output.steps ?? []).slice(0, 8).map((step, position) => toActionRow(ctx, plan.id, position, step, primarySource));
  if (rows.length) {
    const { error: actionError } = await ctx.db.from("actions").insert(rows);
    if (actionError) throw actionError;
  }
  return { planId: plan.id as string, missing: output.missing ?? [], understanding: output.understanding ?? "" };
}

function toActionRow(ctx: RequestContext, planId: string, position: number, step: PlannedStep, sourceCaptureId: string | null) {
  const contentOnly = CONTENT_ONLY.has(step.kind);
  const base = {
    workspace_id: ctx.workspaceId,
    user_id: ctx.userId,
    plan_id: planId,
    position,
    kind: step.kind,
    source_capture_id: sourceCaptureId,
    external: EXTERNAL.has(step.kind),
    requires_approval: !contentOnly,
    // Prepared content is finished work; it is not a sent email.
    status: contentOnly ? "completed" : "proposed",
    completed_at: contentOnly ? new Date().toISOString() : null,
  };
  const when = (phrase?: string | null) => (phrase ? parseWhen(phrase, { timeZone: ctx.timezone }) : null);

  switch (step.kind) {
    case "summarize":
      return { ...base, title: step.title || "Summary", payload: { text: step.text ?? step.body ?? "" } };
    case "draft_email":
      return {
        ...base,
        title: step.title || `Email${step.to_name ? ` to ${step.to_name}` : ""}`,
        payload: { to: step.to ?? null, to_name: step.to_name ?? null, subject: step.subject ?? "", body: step.body ?? step.text ?? "" },
        result: { state: "draft_ready", note: "Draft prepared. Not sent." },
      };
    case "draft_agenda":
    case "draft_document":
      return { ...base, title: step.title || "Draft", payload: { body: step.body ?? step.text ?? "" } };
    case "create_reminder": {
      const parsed = when(step.when);
      return {
        ...base,
        title: step.title || "Reminder",
        payload: { title: step.title, when_text: step.when ?? null, remind_at: parsed?.date.toISOString() ?? null, timezone: ctx.timezone },
      };
    }
    case "create_task":
    case "create_external_task": {
      const parsed = when(step.due);
      return {
        ...base,
        title: step.title || "Task",
        payload: {
          title: step.title,
          due_text: step.due ?? null,
          due_at: parsed?.date.toISOString() ?? null,
          due_has_time: parsed?.hasTime ?? false,
          timezone: ctx.timezone,
        },
      };
    }
    case "create_calendar_event": {
      const parsed = when(step.start);
      return {
        ...base,
        title: step.title || "Event",
        payload: {
          title: step.title,
          start_text: step.start ?? null,
          start_at: parsed?.hasTime ? parsed.date.toISOString() : null,
          duration_minutes: Math.min(Math.max(step.duration_minutes ?? 30, 5), 480),
          attendees: (step.attendees ?? []).filter((a) => /@/.test(a)),
          timezone: ctx.timezone,
        },
      };
    }
    case "send_slack_message":
      return { ...base, title: step.title || "Slack message", payload: { channel: step.channel ?? null, text: step.text ?? step.body ?? "" } };
    default:
      return { ...base, kind: "draft_document", title: step.title || "Draft", payload: { body: step.body ?? step.text ?? "" } };
  }
}
