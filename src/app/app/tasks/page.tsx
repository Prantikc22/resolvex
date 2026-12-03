"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bell, Check, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useMe } from "@/components/app/AppShell";
import { formatWhen } from "@/components/app/bits";
import { PlanCard, type Plan } from "@/components/app/PlanCard";
import { CheckButton } from "@/components/app/CheckButton";
import { Badge, Button, Empty, ErrorNote, Input, Skeleton, Tabs } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { cn, relativeTime } from "@/lib/utils";

type Task = { id: string; title: string; status: string; priority: string; due_at: string | null; due_has_time: boolean; is_commitment: boolean; source_capture_id: string | null; source_quote: string | null; origin: string; captures: { title: string } | null };
type Reminder = { id: string; title: string; remind_at: string; status: string };
type Tab = "tasks" | "suggested" | "reminders" | "actions";

function TasksInner() {
  const params = useSearchParams();
  const { me } = useMe();
  const tz = me?.user.timezone;
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || "tasks");
  const [showDone, setShowDone] = useState(false);
  const tasks = useApi<{ tasks: Task[] }>(`/api/tasks?status=${showDone ? "open,suggested,done" : "open,suggested"}`, [showDone]);
  const reminders = useApi<{ reminders: Reminder[] }>(tab === "reminders" ? "/api/reminders?status=scheduled,delivered" : null);
  const plans = useApi<{ plans: Plan[] }>(tab === "actions" ? "/api/plans" : null);
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false);

  const all = tasks.data?.tasks ?? [];
  const open = all.filter((t) => t.status === "open");
  const done = all.filter((t) => t.status === "done");
  const suggested = all.filter((t) => t.status === "suggested");

  const patch = async (task: Task, body: Record<string, unknown>) => {
    tasks.setData({ tasks: all.map((t) => (t.id === task.id ? { ...t, ...(body.status ? { status: body.status as string } : {}) } : t)) });
    try {
      await api(`/api/tasks/${task.id}`, { method: "PATCH", json: body });
    } catch (err) {
      toast.error((err as Error).message);
      void tasks.reload();
    }
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setAdding(true);
    try {
      if (tab === "reminders") {
        await api("/api/reminders", { method: "POST", json: { title } });
        void reminders.reload();
        window.dispatchEvent(new Event("rx:reminders-changed"));
      } else {
        await api("/api/tasks", { method: "POST", json: { title, parseDates: true } });
        void tasks.reload();
      }
      setTitle("");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setAdding(false);
    }
  };

  const groups = groupByDue(open, tz);

  return (
    <div>
      <h1 className="text-[30px] font-semibold tracking-[-0.035em] md:text-[36px]">Tasks & actions</h1>
      <p className="mt-1 text-[14.5px] text-muted">What you owe, what ResolveX found, and what&apos;s waiting for your approval.</p>

      <div className="mt-6">
        <Tabs<Tab>
          value={tab}
          onChange={setTab}
          items={[
            { value: "tasks", label: "Tasks", count: open.length },
            { value: "suggested", label: "Suggested", count: suggested.length },
            { value: "reminders", label: "Reminders" },
            { value: "actions", label: "Actions" },
          ]}
        />
      </div>

      {(tab === "tasks" || tab === "reminders") && (
        <form onSubmit={add} className="mt-5 flex gap-2">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={tab === "reminders" ? "Remind me to… (e.g. “renew passport next Monday 9am”)" : "Add a task — “send deck to Priya Friday”"} />
          <Button loading={adding}>
            <Plus className="size-4" /> Add
          </Button>
        </form>
      )}

      {tasks.error && <div className="mt-4"><ErrorNote message={tasks.error.message} onRetry={tasks.reload} /></div>}

      {tab === "tasks" && (
        <div className="mt-6 space-y-8">
          {tasks.loading && !tasks.data && <Skeleton className="h-40" />}
          {groups.map(([label, items]) => (
            <section key={label}>
              <p className={cn("label", label === "Overdue" && "!text-brick")}>{label}</p>
              <ul className="mt-2 divide-y divide-line-2 rounded-2xl border border-line bg-card">
                <AnimatePresence initial={false}>
                  {items.map((t) => (
                    <motion.li key={t.id} layout exit={{ opacity: 0, height: 0 }} className="flex items-start gap-3 px-4 py-3">
                      <CheckButton onDone={() => patch(t, { status: "done" })} label={`Complete ${t.title}`} className="mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14.5px]">
                          {t.title}
                          {t.is_commitment && <Badge tone="signal" className="ml-2">you promised</Badge>}
                        </p>
                        {t.source_capture_id && t.captures && (
                          <Link href={`/app/memory/${t.source_capture_id}`} className="text-[12px] text-muted hover:underline">from {t.captures.title}</Link>
                        )}
                      </div>
                      {t.due_at && <span className="mono pt-0.5 text-[11.5px] text-muted">{formatWhen(t.due_at, tz, t.due_has_time)}</span>}
                      <button onClick={() => patch(t, { status: "dismissed" })} className="grid size-7 shrink-0 place-items-center rounded-full text-faint hover:text-brick" aria-label="Remove">
                        <Trash2 className="size-3.5" />
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </section>
          ))}
          {tasks.data && open.length === 0 && <Empty title="All clear" body="Add a task above, accept suggestions from your meetings, or ask ResolveX to “remind me to…”." />}
          <button onClick={() => setShowDone((v) => !v)} className="text-[13px] text-muted hover:text-ink">{showDone ? "Hide" : "Show"} completed</button>
          {showDone && done.length > 0 && (
            <ul className="space-y-1">
              {done.map((t) => (
                <li key={t.id} className="flex items-center gap-3 text-[14px] text-muted">
                  <button onClick={() => patch(t, { status: "open" })} className="grid size-[18px] place-items-center rounded-md bg-ink text-paper" aria-label="Reopen"><Check className="size-3" /></button>
                  <span className="line-through">{t.title}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "suggested" && (
        <div className="mt-6">
          <p className="mb-4 text-[13.5px] text-muted">Found in your meetings and notes. Nothing is added to your list until you accept it.</p>
          {suggested.length > 1 && (
            <Button size="sm" variant="secondary" className="mb-4" onClick={async () => { for (const t of suggested) await patch(t, { status: "open" }); toast(`Added ${suggested.length} tasks`); }}>
              <Check className="size-4" /> Accept all
            </Button>
          )}
          <ul className="space-y-2">
            {suggested.map((t) => (
              <li key={t.id} className="rounded-2xl border border-dashed border-ink-2 bg-card px-4 py-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[14.5px]">{t.title}</p>
                    {t.source_quote && <p className="serif mt-1 text-[14px] text-muted italic">“{t.source_quote}”</p>}
                    <p className="mt-1 text-[12px] text-muted">
                      {t.captures && t.source_capture_id ? <Link href={`/app/memory/${t.source_capture_id}`} className="hover:underline">{t.captures.title}</Link> : null}
                      {t.due_at ? ` · due ${formatWhen(t.due_at, tz, t.due_has_time)}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button size="sm" onClick={() => patch(t, { status: "open" })}><Check className="size-3.5" /> Accept</Button>
                    <Button size="sm" variant="ghost" onClick={() => patch(t, { status: "dismissed" })}><X className="size-3.5" /></Button>
                  </div>
                </div>
              </li>
            ))}
            {tasks.data && suggested.length === 0 && <Empty title="No suggestions" body="When you record a meeting, action items that look like yours show up here first." />}
          </ul>
        </div>
      )}

      {tab === "reminders" && (
        <ul className="mt-6 space-y-2">
          {reminders.loading && !reminders.data && <Skeleton className="h-20" />}
          {reminders.data?.reminders.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-xl border border-line bg-card px-4 py-3">
              <Bell className={cn("size-4", r.status === "delivered" ? "text-faint" : "text-ink")} />
              <span className={cn("flex-1 text-[14.5px]", r.status === "delivered" && "text-muted")}>{r.title}</span>
              <span className="mono text-[11.5px] text-muted">{r.status === "delivered" ? `sent ${relativeTime(r.remind_at)}` : formatWhen(r.remind_at, tz)}</span>
              <button
                onClick={async () => {
                  await api(`/api/reminders/${r.id}`, { method: "DELETE" });
                  void reminders.reload();
                }}
                className="grid size-7 place-items-center rounded-full text-faint hover:text-brick"
                aria-label="Delete reminder"
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          ))}
          {reminders.data?.reminders.length === 0 && <Empty icon={<Bell className="size-6" />} title="No reminders" body="Reminders show as notifications in the Mac app and in open ResolveX tabs, and by email if you're away." />}
        </ul>
      )}

      {tab === "actions" && (
        <div className="mt-6 space-y-8">
          {plans.loading && !plans.data && <Skeleton className="h-48" />}
          {plans.data?.plans.length === 0 && <Empty title="No actions yet" body="Ask ResolveX to follow up on something — “draft a recap of today’s call and remind me to check in Friday” — and the steps appear here." action={<Link href="/app/ask" className="rounded-full bg-ink px-4 py-2 text-[14px] text-paper">Open Ask</Link>} />}
          {plans.data?.plans.map((p) => (
            <section key={p.id} id={`plan-${p.id}`} className={cn(params.get("plan") === p.id && "rounded-3xl ring-2 ring-signal ring-offset-4 ring-offset-paper")}>
              <div className="mb-2 flex items-baseline justify-between gap-4">
                <p className="serif text-[18px] italic">“{p.instruction}”</p>
                <span className="shrink-0 text-[12px] text-muted">{relativeTime(p.created_at)}</span>
              </div>
              <PlanCard planId={p.id} initial={p} />
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

function groupByDue(tasks: Task[], tz?: string): [string, Task[]][] {
  const now = new Date();
  const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(d);
  const today = dayKey(now);
  const tomorrow = dayKey(new Date(now.getTime() + 86_400_000));
  const week = now.getTime() + 7 * 86_400_000;
  const buckets: Record<string, Task[]> = { Overdue: [], Today: [], Tomorrow: [], "This week": [], Later: [], "No date": [] };
  for (const t of tasks) {
    if (!t.due_at) buckets["No date"].push(t);
    else {
      const d = new Date(t.due_at);
      const key = dayKey(d);
      if (key < today) buckets.Overdue.push(t);
      else if (key === today) buckets.Today.push(t);
      else if (key === tomorrow) buckets.Tomorrow.push(t);
      else if (d.getTime() < week) buckets["This week"].push(t);
      else buckets.Later.push(t);
    }
  }
  return Object.entries(buckets).filter(([, v]) => v.length);
}

export default function TasksPage() {
  return (
    <Suspense>
      <TasksInner />
    </Suspense>
  );
}
