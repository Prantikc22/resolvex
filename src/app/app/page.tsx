"use client";

import { InboxCloserIcon } from "@/components/brand/InboxCloserIcon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Bell, CircleDot, Download, FileUp, Mic, NotebookPen } from "lucide-react";
import { toast } from "sonner";
import { useMe } from "@/components/app/AppShell";
import { CaptureStatus, KIND_META, KindChip, formatWhen, greeting } from "@/components/app/bits";
import { StatusPill } from "@/components/marketing/demos/StatusPill";
import { CheckButton } from "@/components/app/CheckButton";
import { Card, ErrorNote, Skeleton } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { cn, relativeTime } from "@/lib/utils";

type Overview = {
  tasks: { id: string; title: string; due_at: string | null; due_has_time: boolean; is_commitment: boolean; priority: string }[];
  suggestedTasks: number;
  reminders: { id: string; title: string; remind_at: string }[];
  captures: { id: string; kind: string; title: string; summary: string | null; status: string; occurred_at: string }[];
  pendingActions: { id: string; kind: string; title: string; status: string; plan_id: string }[];
  stats: { wordsDictatedThisWeek: number; minutesSavedEstimate: number };
  desktopConnected: boolean;
  inboxCloser: {
    connected: boolean;
    youOwe: number;
    owedToYou: number;
    overdue: number;
    locked: number;
    top: { id: string; direction: string; name: string | null; reason: string | null; subject: string | null; last_message_at: string | null }[];
  } | null;
};

const SUGGESTIONS = ["What am I supposed to follow up on this week?", "Summarise my last meeting and draft a follow-up", "What commitments did I make recently?"];

export default function TodayPage() {
  const { me } = useMe();
  const router = useRouter();
  const { data, error, loading, reload, setData } = useApi<Overview>("/api/overview");
  const [ask, setAsk] = useState("");
  const [now] = useState(() => Date.now());
  const tz = me?.user.timezone;

  const complete = async (id: string) => {
    if (!data) return;
    setData({ ...data, tasks: data.tasks.filter((t) => t.id !== id) });
    try {
      await api(`/api/tasks/${id}`, { method: "PATCH", json: { status: "done" } });
      toast("Task done");
    } catch (err) {
      toast.error((err as Error).message);
      void reload();
    }
  };

  const submit = (q: string) => {
    if (!q.trim()) return;
    router.push(`/app/ask?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <div>
      <section className="-mx-4 -mt-6 bg-signal px-4 pt-7 pb-6 text-white md:mx-0 md:mt-0 md:rounded-[28px] md:p-8">
        <p className="text-[13px] font-medium text-white/75">{new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "long", month: "long", day: "numeric" }).format(new Date())}</p>
        <h1 className="mt-1.5 text-[34px] font-semibold tracking-[-0.04em] md:text-[44px]">
          {greeting(tz)}
          {me?.user.name ? <span className="serif font-normal italic">, {me.user.name.split(" ")[0]}</span> : ""}.
        </h1>
        {data && (
          <p className="mt-1 text-[14.5px] text-white/85">
            {[
              data.pendingActions.length ? `${data.pendingActions.length} to approve` : null,
              data.tasks.length ? `${data.tasks.length} on your plate` : null,
              data.reminders.length ? `${data.reminders.length} reminder${data.reminders.length > 1 ? "s" : ""}` : null,
            ].filter(Boolean).join(" · ") || "All clear. Nice work."}
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(ask);
          }}
          className="mt-5 rounded-2xl bg-card p-2 text-ink shadow-[0_24px_50px_-24px_rgba(5,20,60,0.6)]"
        >
          <div className="flex items-center gap-2">
            <input
              value={ask}
              onChange={(e) => setAsk(e.target.value)}
              placeholder="Ask your memory, or tell ResolveX what to get done…"
              className="h-12 flex-1 bg-transparent px-3 text-[16px] outline-none placeholder:text-faint"
              aria-label="Ask ResolveX"
            />
            <button type="submit" className="grid size-11 place-items-center rounded-xl bg-signal text-white transition-transform hover:-translate-y-px active:scale-95" aria-label="Ask">
              <ArrowRight className="size-5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 px-2 pt-1 pb-1.5">
            {SUGGESTIONS.map((s) => (
              <button type="button" key={s} onClick={() => submit(s)} className="rounded-full bg-signal-wash px-3 py-1 text-[12.5px] text-signal-ink transition-colors hover:bg-signal hover:text-white">
                {s}
              </button>
            ))}
          </div>
        </form>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4">
        {[
          { href: "/app/record?mode=meeting", label: "Record meeting", icon: CircleDot, tone: "bg-brick text-white" },
          { href: "/app/record?mode=voice_note", label: "Voice note", icon: Mic, tone: "bg-signal-wash text-signal-ink" },
          { href: "/app/memory?new=note", label: "Write a note", icon: NotebookPen, tone: "bg-amber-wash text-amber" },
          { href: "/app/memory?new=import", label: "Import file", icon: FileUp, tone: "bg-moss-wash text-moss" },
        ].map((item, i) => (
          <motion.div key={item.href} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
            <Link href={item.href} className="group flex items-center gap-3 rounded-2xl border border-line bg-card px-3 py-3 text-[14px] font-medium transition-all hover:-translate-y-0.5 hover:border-ink active:scale-[0.98]">
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", item.tone)}>
                <item.icon className="size-[18px]" strokeWidth={2} />
              </span>
              {item.label}
            </Link>
          </motion.div>
        ))}
      </div>

      {error && (
        <div className="mt-8">
          <ErrorNote message={error.message} onRetry={reload} />
        </div>
      )}

      {data?.inboxCloser && (
        <Link href="/app/inbox-closer" className="group mt-8 block rounded-[24px] border border-line bg-card p-5 transition-colors hover:border-ink md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-[13px] font-medium text-muted"><InboxCloserIcon className="size-5" /> Inbox Closer</p>
              {data.inboxCloser.connected ? (
                <p className="mt-1.5 text-[20px] font-semibold tracking-[-0.03em]">
                  {data.inboxCloser.youOwe + data.inboxCloser.owedToYou === 0
                    ? "Inbox closed. Nobody is waiting on you."
                    : `${data.inboxCloser.youOwe} ${data.inboxCloser.youOwe === 1 ? "reply" : "replies"} you owe · ${data.inboxCloser.owedToYou} waiting on others`}
                </p>
              ) : (
                <p className="mt-1.5 text-[20px] font-semibold tracking-[-0.03em]">How many replies do you owe? <span className="serif font-normal italic text-signal-ink">Find out free.</span></p>
              )}
            </div>
            <ArrowUpRight className="size-5 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
          </div>
          {data.inboxCloser.top.length > 0 && (
            <div className="mt-4 grid gap-2 md:grid-cols-3">
              {data.inboxCloser.top.map((t) => (
                <div key={t.id} className="rounded-xl bg-paper-2 px-3.5 py-3">
                  <p className="flex justify-between text-[12px] text-muted"><span className="truncate font-medium text-ink">{t.name ?? "Someone"}</span><span className="shrink-0 pl-2">{relativeTime(t.last_message_at)}</span></p>
                  <p className="mt-1 line-clamp-2 text-[13.5px] text-ink-2">{t.reason ?? t.subject}</p>
                </div>
              ))}
            </div>
          )}
        </Link>
      )}

      {data && !data.desktopConnected && (
        <Card className="mt-8 flex flex-col gap-4 bg-night p-6 text-paper md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[17px] font-medium">Dictate into any app on your Mac</p>
            <p className="mt-1 text-[14px] text-[#9aa7bd]">Install the desktop app to use the shortcut everywhere — Mail, Slack, Docs, your editor.</p>
          </div>
          <Link href="/download" className="inline-flex items-center gap-2 self-start rounded-full bg-paper px-4 py-2.5 text-[14px] font-medium text-ink md:self-auto">
            <Download className="size-4" /> Get the Mac app
          </Link>
        </Card>
      )}

      <div className="mt-10 grid gap-8 [&>*]:min-w-0 lg:grid-cols-[1.25fr_1fr]">
        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em]">
              Needs your approval
              {!!data?.pendingActions.length && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-amber px-1.5 text-[11.5px] text-white">{data.pendingActions.length}</span>}
            </h2>
            <Link href="/app/tasks?tab=actions" className="text-[13px] text-muted hover:text-ink">All actions</Link>
          </div>
          <div className="mt-3 space-y-2">
            {loading && !data && <Skeleton className="h-16" />}
            {data?.pendingActions.length === 0 && <p className="rounded-xl border border-dashed border-line px-4 py-5 text-[14px] text-muted">Nothing waiting. Ask ResolveX to follow up on a meeting and the steps will appear here for approval.</p>}
            {data?.pendingActions.map((a) => (
              <Link key={a.id} href={`/app/tasks?tab=actions&plan=${a.plan_id}`} className="flex items-center justify-between gap-3 rounded-xl border border-amber/25 bg-amber-wash/60 px-4 py-3 transition-colors hover:border-amber">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="size-2 shrink-0 rounded-full bg-amber" />
                  <span className="truncate text-[14px] font-medium">{a.title}</span>
                </span>
                <StatusPill state={a.status as "proposed"} />
              </Link>
            ))}
          </div>

          <div className="mt-8 flex items-baseline justify-between">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">On your plate</h2>
            <Link href="/app/tasks" className="text-[13px] text-muted hover:text-ink">
              All tasks{data?.suggestedTasks ? ` · ${data.suggestedTasks} suggested` : ""}
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-line-2 rounded-xl border border-line bg-card">
            {loading && !data && <li className="p-4"><Skeleton className="h-5" /></li>}
            {data?.tasks.length === 0 && <li className="px-4 py-5 text-[14px] text-muted">No open tasks. Add one from Tasks, or say “remind me to…” in Ask.</li>}
            {data?.tasks.map((t) => {
              const overdue = t.due_at && new Date(t.due_at).getTime() < now;
              return (
                <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                  <CheckButton onDone={() => complete(t.id)} label={`Complete ${t.title}`} />
                  <span className="flex-1 text-[14px]">
                    {t.title}
                    {t.is_commitment && <span className="mono ml-2 text-[10.5px] text-signal-ink">you promised</span>}
                  </span>
                  {t.due_at && <span className={cn("mono text-[11.5px]", overdue ? "text-brick" : "text-muted")}>{formatWhen(t.due_at, tz, t.due_has_time)}</span>}
                </li>
              );
            })}
          </ul>

          {data && data.reminders.length > 0 && (
            <>
              <h2 className="mt-8 text-[17px] font-semibold tracking-[-0.02em]">Upcoming reminders</h2>
              <ul className="mt-3 space-y-1.5">
                {data.reminders.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 text-[14px]">
                    <span className="grid size-7 place-items-center rounded-lg bg-signal-wash text-signal-ink"><Bell className="size-3.5" /></span>
                    <span className="flex-1">{r.title}</span>
                    <span className="mono text-[11.5px] text-muted">{formatWhen(r.remind_at, tz)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section>
          <div className="grid grid-cols-2 gap-2">
            <Card className="border-transparent bg-signal-wash p-4">
              <p className="label !text-signal-ink">Dictated this week</p>
              <p className="display mt-3 text-[40px] text-signal-ink">{data ? data.stats.wordsDictatedThisWeek.toLocaleString() : "—"}</p>
              <p className="text-[12.5px] text-muted">words</p>
            </Card>
            <Card className="border-transparent bg-moss-wash p-4">
              <p className="label !text-moss">Typing time saved</p>
              <p className="display mt-3 text-[40px] text-moss">{data ? Math.max(0, data.stats.minutesSavedEstimate) : "—"}</p>
              <p className="text-[12.5px] text-muted">min · estimate vs 40 wpm typing</p>
            </Card>
          </div>
          <div className="mt-8 flex items-baseline justify-between">
            <h2 className="text-[17px] font-semibold tracking-[-0.02em]">Recently captured</h2>
            <Link href="/app/memory" className="text-[13px] text-muted hover:text-ink">Memory</Link>
          </div>
          <ul className="mt-3 space-y-2">
            {loading && !data && <Skeleton className="h-20" />}
            {data?.captures.length === 0 && <p className="rounded-xl border border-dashed border-line px-4 py-5 text-[14px] text-muted">Your meetings, voice notes and documents will show up here.</p>}
            {data?.captures.map((c) => (
              <li key={c.id}>
                <Link href={`/app/memory/${c.id}`} className="group flex gap-3 rounded-xl border border-line bg-card px-3 py-3 transition-colors hover:border-ink">
                  <KindChip kind={c.kind} />
                  <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[12px] text-muted">
                    {KIND_META[c.kind]?.label ?? "Capture"} · {relativeTime(c.occurred_at)}
                    <CaptureStatus status={c.status} />
                    <ArrowUpRight className="ml-auto size-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                  </div>
                  <p className="mt-0.5 text-[14.5px] font-medium">{c.title}</p>
                  {c.summary && <p className="mt-1 line-clamp-2 text-[13px] text-ink-2">{c.summary}</p>}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
