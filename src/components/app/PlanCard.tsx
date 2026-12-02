"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, CalendarPlus, Check, Copy, FileText, ListTodo, Mail, MessageSquare, Pencil } from "lucide-react";
import { toast } from "sonner";
import { StatusPill, type ActionState } from "@/components/marketing/demos/StatusPill";
import { Button, Input, Skeleton, Textarea } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { formatWhen, KindIcon } from "@/components/app/bits";
import { useMe } from "@/components/app/AppShell";
import { cn } from "@/lib/utils";

export type Action = {
  id: string;
  kind: string;
  title: string;
  status: string;
  payload: Record<string, unknown>;
  result: Record<string, unknown> | null;
  error: string | null;
  external: boolean;
  requires_approval: boolean;
  position: number;
};

export type Plan = {
  id: string;
  instruction: string;
  summary: string | null;
  evidence: { ref: number; capture_id: string; title: string; kind: string; occurred_at: string; quote: string }[];
  status: string;
  created_at: string;
  actions: Action[];
};

const ICONS: Record<string, typeof Mail> = {
  summarize: FileText,
  draft_email: Mail,
  send_email: Mail,
  save_email_draft: Mail,
  create_reminder: Bell,
  create_task: ListTodo,
  create_external_task: ListTodo,
  create_calendar_event: CalendarPlus,
  send_slack_message: MessageSquare,
  draft_agenda: FileText,
  draft_document: FileText,
};

function pillState(action: Action): { state: ActionState; label?: string } {
  const r = action.result as { state?: string; provider?: string } | null;
  if (action.status === "completed") {
    if (action.kind === "draft_email") return { state: "draft" };
    if (["summarize", "draft_agenda", "draft_document"].includes(action.kind)) return { state: "completed", label: "Ready" };
    if (r?.state === "sent") return { state: "completed", label: `Sent${r.provider ? ` · ${r.provider}` : ""}` };
    if (r?.state === "draft_saved") return { state: "completed", label: "Saved to Gmail drafts" };
    return { state: "completed", label: "Created" };
  }
  return { state: action.status as ActionState };
}

function str(v: unknown) {
  return typeof v === "string" ? v : "";
}

export function PlanCard({ planId, initial }: { planId: string; initial?: Plan }) {
  const { data, setData, loading } = useApi<{ plan: Plan }>(initial ? null : `/api/plans/${planId}`);
  const plan = data?.plan ?? initial;
  const [local, setLocal] = useState<Plan | null>(null);
  const current = local ?? plan;

  if (!current) return loading ? <Skeleton className="h-40" /> : null;

  const update = (action: Action) => {
    const next = { ...current, actions: current.actions.map((a) => (a.id === action.id ? action : a)) };
    setLocal(next);
    if (data) setData({ plan: next });
  };

  const approvable = current.actions.filter((a) => a.status === "proposed" && !needsInput(a) && !["send_email", "save_email_draft"].includes(a.kind));

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-card">
      {current.evidence?.length > 0 && (
        <div className="border-b border-line-2 px-5 py-3">
          <p className="label">Based on</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {current.evidence.slice(0, 4).map((e) => (
              <Link key={`${e.capture_id}-${e.ref}`} href={`/app/memory/${e.capture_id}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[12px] hover:border-ink">
                <KindIcon kind={e.kind} className="size-3" />
                {e.title}
                <span className="text-muted">· {formatWhen(e.occurred_at, undefined, false)}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
      {current.summary?.includes("Missing:") && (
        <div className="border-b border-line-2 bg-amber-wash/40 px-5 py-2.5 text-[13px] text-amber">
          {current.summary
            .split("\n")
            .filter((l) => l.startsWith("Missing:"))
            .map((l) => (
              <p key={l}>{l.replace("Missing:", "Couldn't find:")}</p>
            ))}
        </div>
      )}
      <ul className="divide-y divide-line-2">
        {current.actions.map((action) => (
          <ActionRow key={action.id} action={action} onChange={update} />
        ))}
        {current.actions.length === 0 && <li className="px-5 py-4 text-[14px] text-muted">No steps were proposed. Try rephrasing what you need.</li>}
      </ul>
      {approvable.length > 1 && (
        <div className="flex justify-end border-t border-line-2 px-5 py-3">
          <ApproveAll actions={approvable} onChange={update} />
        </div>
      )}
    </div>
  );
}

function needsInput(a: Action) {
  if (a.kind === "create_reminder") return !a.payload.remind_at;
  if (a.kind === "create_calendar_event") return !a.payload.start_at;
  return false;
}

function ApproveAll({ actions, onChange }: { actions: Action[]; onChange: (a: Action) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      size="sm"
      loading={busy}
      onClick={async () => {
        setBusy(true);
        for (const a of actions) {
          try {
            const { action } = await api<{ action: Action }>(`/api/actions/${a.id}`, { method: "PATCH", json: { op: "approve" } });
            onChange(action);
          } catch (err) {
            toast.error(`${a.title}: ${(err as Error).message}`);
          }
        }
        setBusy(false);
      }}
    >
      <Check className="size-4" /> Approve {actions.length} steps
    </Button>
  );
}

function ActionRow({ action, onChange }: { action: Action; onChange: (a: Action) => void }) {
  const { me } = useMe();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>(action.payload);
  const Icon = ICONS[action.kind] ?? FileText;
  const pill = pillState(action);
  const tz = me?.user.timezone;

  const call = async (body: Record<string, unknown>, label: string) => {
    setBusy(label);
    try {
      const { action: next } = await api<{ action: Action }>(`/api/actions/${action.id}`, { method: "PATCH", json: body });
      onChange(next);
      setDraft(next.payload);
      if (next.status === "completed") toast.success(next.kind === "send_email" ? "Email sent" : "Done");
      if (next.status === "failed" || next.error) toast.error(next.error ?? "That didn't work.");
      return next;
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const save = async () => {
    const next = await call({ op: "edit", payload: draft }, "save");
    if (next) setEditing(false);
  };

  const body = str(action.payload.body) || str(action.payload.text);
  const isEmail = ["draft_email", "send_email", "save_email_draft"].includes(action.kind);
  const canEdit = ["proposed", "failed"].includes(action.status) || (action.status === "completed" && (isEmail || action.kind.startsWith("draft") || action.kind === "summarize") && action.kind !== "send_email");
  const sent = action.kind === "send_email" && action.status === "completed";

  return (
    <li className="px-5 py-4">
      <div className="flex items-start gap-3">
        <Icon className="mt-0.5 size-4 shrink-0 text-muted" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[14.5px] font-medium">{action.title}</p>
            <StatusPill state={pill.state} label={pill.label} />
          </div>
          {action.kind === "create_reminder" && (
            <p className="mono mt-1 text-[12px] text-muted">
              {action.payload.remind_at ? formatWhen(str(action.payload.remind_at), tz) : "No time yet — add one to approve"}
            </p>
          )}
          {action.kind === "create_task" && action.payload.due_at ? <p className="mono mt-1 text-[12px] text-muted">Due {formatWhen(str(action.payload.due_at), tz, Boolean(action.payload.due_has_time))}</p> : null}
          {action.kind === "create_calendar_event" && (
            <p className="mono mt-1 text-[12px] text-muted">
              {action.payload.start_at ? formatWhen(str(action.payload.start_at), tz) : "No start time yet"} · {String(action.payload.duration_minutes ?? 30)} min
              {Array.isArray(action.payload.attendees) && action.payload.attendees.length ? ` · ${(action.payload.attendees as string[]).join(", ")}` : ""}
            </p>
          )}
          {action.kind === "send_slack_message" && <p className="mono mt-1 text-[12px] text-muted">to {str(action.payload.channel) || "— add a channel"}</p>}
          {isEmail && !editing && (
            <div className="mt-2 rounded-xl bg-paper px-3.5 py-3 text-[13.5px]">
              <p className="text-muted">
                To: <span className="text-ink">{str(action.payload.to) || (str(action.payload.to_name) ? `${str(action.payload.to_name)} (no address yet)` : "—")}</span>
              </p>
              <p className="mt-0.5 text-muted">
                Subject: <span className="text-ink">{str(action.payload.subject) || "—"}</span>
              </p>
              <p className="mt-2.5 whitespace-pre-wrap text-ink-2">{body}</p>
            </div>
          )}
          {!isEmail && body && !editing && <p className="mt-2 rounded-xl bg-paper px-3.5 py-3 text-[13.5px] whitespace-pre-wrap text-ink-2">{body}</p>}

          <AnimatePresence>
            {editing && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-3 space-y-2 overflow-hidden">
                {isEmail && (
                  <>
                    <Input placeholder="Recipient email" value={str(draft.to)} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
                    <Input placeholder="Subject" value={str(draft.subject)} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
                  </>
                )}
                {["create_reminder", "create_task", "create_external_task", "create_calendar_event", "send_slack_message"].includes(action.kind) && (
                  <Input placeholder="Title" value={str(draft.title)} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
                )}
                {action.kind === "create_reminder" && <Input placeholder="When? e.g. Friday 9am" defaultValue={str(draft.when_text)} onChange={(e) => setDraft({ ...draft, when_text: e.target.value, remind_at: undefined })} />}
                {action.kind === "create_task" && <Input placeholder="Due? e.g. next Tuesday" defaultValue={str(draft.due_text)} onChange={(e) => setDraft({ ...draft, due_text: e.target.value, due_at: undefined })} />}
                {action.kind === "create_calendar_event" && (
                  <>
                    <Input placeholder="Starts? e.g. Thursday 3pm" defaultValue={str(draft.start_text)} onChange={(e) => setDraft({ ...draft, start_text: e.target.value, start_at: undefined })} />
                    <Input placeholder="Attendee emails, comma separated" defaultValue={Array.isArray(draft.attendees) ? (draft.attendees as string[]).join(", ") : ""} onChange={(e) => setDraft({ ...draft, attendees: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
                  </>
                )}
                {action.kind === "send_slack_message" && <Input placeholder="#channel" value={str(draft.channel)} onChange={(e) => setDraft({ ...draft, channel: e.target.value })} />}
                {(isEmail || action.kind.startsWith("draft") || action.kind === "summarize" || action.kind === "send_slack_message") && (
                  <Textarea rows={8} value={str(draft.body) || str(draft.text)} onChange={(e) => setDraft(action.kind === "summarize" || action.kind === "send_slack_message" ? { ...draft, text: e.target.value } : { ...draft, body: e.target.value })} />
                )}
                <div className="flex gap-2">
                  <Button size="sm" onClick={save} loading={busy === "save"}>Save</Button>
                  <Button size="sm" variant="ghost" onClick={() => { setDraft(action.payload); setEditing(false); }}>Cancel</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {action.error && action.status !== "completed" && <p className="mt-2 text-[13px] text-brick">{action.error}</p>}

          {!editing && action.status !== "cancelled" && !sent && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {action.kind === "draft_email" || (isEmail && action.status !== "completed") ? (
                <>
                  <Button size="sm" loading={busy === "send"} onClick={() => call({ op: "approve", deliver: { kind: "send_email", provider: "gmail" } }, "send")}>
                    <Image src="/logos/gmail.svg" alt="" width={14} height={14} /> Approve & send
                  </Button>
                  <Button size="sm" variant="secondary" loading={busy === "gdraft"} onClick={() => call({ op: "approve", deliver: { kind: "save_email_draft", provider: "gmail" } }, "gdraft")}>
                    Save to Gmail drafts
                  </Button>
                  <Button size="sm" variant="ghost" loading={busy === "outlook"} onClick={() => call({ op: "approve", deliver: { kind: "send_email", provider: "outlook" } }, "outlook")}>
                    <Image src="/logos/outlook.svg" alt="" width={14} height={14} /> Send via Outlook
                  </Button>
                </>
              ) : (
                ["proposed", "failed"].includes(action.status) && (
                  <Button size="sm" disabled={needsInput(action)} loading={busy === "approve"} onClick={() => call({ op: action.status === "failed" ? "retry" : "approve" }, "approve")}>
                    <Check className="size-4" /> {action.status === "failed" ? "Retry" : "Approve"}
                  </Button>
                )
              )}
              {canEdit && (
                <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
                  <Pencil className="size-3.5" /> Edit
                </Button>
              )}
              {body && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    await navigator.clipboard.writeText(isEmail && str(action.payload.subject) ? `Subject: ${str(action.payload.subject)}\n\n${body}` : body);
                    toast("Copied");
                  }}
                >
                  <Copy className="size-3.5" /> Copy
                </Button>
              )}
              {["proposed", "approved"].includes(action.status) && (
                <button onClick={() => call({ op: "cancel" }, "cancel")} className={cn("ml-auto text-[12.5px] text-muted hover:text-brick")}>
                  Dismiss
                </button>
              )}
            </div>
          )}
          {action.status === "failed" && action.external && <p className="mt-2 text-[12px] text-muted">If you&apos;re not sure whether it went through, check the app before retrying.</p>}
        </div>
      </div>
    </li>
  );
}
