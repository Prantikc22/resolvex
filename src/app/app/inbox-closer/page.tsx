"use client";

import { InboxCloserIcon } from "@/components/brand/InboxCloserIcon";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, BellOff, Check, Clock, Lock, MailCheck, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge, Button, ErrorNote, Skeleton, Textarea } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { cn, relativeTime } from "@/lib/utils";

type Item = {
  id: string;
  provider: "gmail" | "outlook";
  direction: "you_owe" | "owed_to_you";
  counterpart_name: string | null;
  counterpart_email: string | null;
  subject: string | null;
  quote: string | null;
  reason: string | null;
  due_at: string | null;
  status: string;
  action_id: string | null;
  related_capture_id: string | null;
  related_note: string | null;
  web_link: string | null;
  last_message_at: string | null;
  locked?: boolean;
};
type Data = {
  items: Item[];
  summary: { youOwe: number; owedToYou: number; overdue: number; locked: number; closedThisMonth: number };
  connected: string[];
  lastScan: { created_at: string; threads: number; found: number } | null;
  nextFreeScan: string | null;
  paid: boolean;
};
type Action = { id: string; status: string; payload: { body?: string; missing?: string[]; to?: string; provider?: string }; error?: string | null };

function InboxCloserInner() {
  const params = useSearchParams();
  const { data, error, loading, reload, setData } = useApi<Data>("/api/inbox-closer");
  const [scanning, setScanning] = useState(false);
  const autoScanned = useRef(false);

  const scan = async (quiet = false) => {
    setScanning(true);
    try {
      const next = await api<Data & { result: { found: number; closed: number; threads: number } }>("/api/inbox-closer/scan", { method: "POST" });
      setData(next);
      if (!quiet) toast.success(next.result.found ? `Found ${next.result.found} open loop${next.result.found === 1 ? "" : "s"}` : `Checked ${next.result.threads} threads. Nothing new.`);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setScanning(false);
    }
  };

  // First visit after connecting an inbox: scan straight away.
  useEffect(() => {
    if (!data || autoScanned.current) return;
    autoScanned.current = true;
    if (params.get("connected")) toast.success("Inbox connected. Looking for open loops…");
    if (data.connected.length && !data.lastScan) setTimeout(() => void scan(true), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, params]);

  const connect = async (slug: "gmail" | "outlook") => {
    try {
      const { redirectUrl } = await api<{ redirectUrl: string }>(`/api/integrations/${slug}?return=/app/inbox-closer`, { method: "POST" });
      window.location.assign(redirectUrl);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const update = (id: string, patch: Partial<Item> | null) => {
    if (!data) return;
    const items = patch ? data.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) : data.items.filter((i) => i.id !== id);
    setData({ ...data, items, summary: { ...data.summary, youOwe: items.filter((i) => i.direction === "you_owe").length, owedToYou: items.filter((i) => i.direction === "owed_to_you").length } });
  };

  const youOwe = data?.items.filter((i) => i.direction === "you_owe") ?? [];
  const owed = data?.items.filter((i) => i.direction === "owed_to_you") ?? [];

  return (
    <div>
      <section className="-mx-4 -mt-6 bg-ink px-4 pt-7 pb-7 text-paper md:mx-0 md:mt-0 md:rounded-[28px] md:p-9">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[13px] font-medium text-[#9aa7bd]"><InboxCloserIcon className="size-7" /> Inbox Closer</p>
            <h1 className="mt-2 text-[34px] font-semibold leading-[1.05] tracking-[-0.04em] md:text-[46px]">
              Close every loop <span className="serif font-normal italic">in your inbox.</span>
            </h1>
            <p className="mt-2 max-w-xl text-[15px] text-[#c4cede]">Every reply you owe, and everyone who owes you one. Drafted in your voice, sent only when you say so.</p>
          </div>
          {data?.connected.length ? (
            <div className="flex flex-col items-start gap-1.5 md:items-end">
              <Button variant="signal" loading={scanning} onClick={() => scan()} disabled={!data.paid && !!data.nextFreeScan && new Date(data.nextFreeScan) > new Date()}>
                <RefreshCw className="size-4" /> Scan now
              </Button>
              <p className="text-[12px] text-[#9aa7bd]">
                {scanning ? "Reading recent threads…" : data.lastScan ? `Last checked ${relativeTime(data.lastScan.created_at)}` : "Not scanned yet"}
                {!data.paid && data.nextFreeScan ? ` · next free scan ${new Date(data.nextFreeScan).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}` : data.paid ? " · scans every morning" : ""}
              </p>
            </div>
          ) : null}
        </div>
        {data && data.connected.length > 0 && (
          <div className="mt-7 grid grid-cols-3 gap-2 md:max-w-2xl">
            <Stat value={data.summary.youOwe} label="replies you owe" tone="text-paper" />
            <Stat value={data.summary.owedToYou} label="waiting on others" tone="text-paper" />
            <Stat value={data.summary.closedThisMonth} label="closed this month" tone="text-[#8fd3a8]" />
          </div>
        )}
      </section>

      {error && <div className="mt-8"><ErrorNote message={error.message} onRetry={reload} /></div>}
      {loading && !data && (
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-40" />)}
        </div>
      )}

      {data && !data.connected.length && (
        <section className="mt-8 grid gap-6 rounded-[28px] border border-line bg-card p-6 md:grid-cols-[1.2fr_1fr] md:p-9">
          <div>
            <p className="label">Free · 30 seconds</p>
            <h2 className="mt-3 text-[28px] font-semibold leading-tight tracking-[-0.03em]">How many replies do you owe right now?</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-2">Connect your inbox and Inbox Closer reads your last two weeks of threads. It finds the questions you haven&apos;t answered, the promises you made (&ldquo;I&apos;ll send it Friday&rdquo;), and the people who went quiet on you.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="primary" size="lg" onClick={() => connect("gmail")}><Image src="/logos/gmail.svg" alt="" width={18} height={18} /> Connect Gmail</Button>
              <Button variant="secondary" size="lg" onClick={() => connect("outlook")}><Image src="/logos/outlook.svg" alt="" width={18} height={18} /> Connect Outlook</Button>
            </div>
            <p className="mt-4 text-[12.5px] text-muted">You sign in on Google&apos;s or Microsoft&apos;s own page. We keep the subject and one short quote per loop, never your email bodies. Nothing is ever sent without your tap.</p>
          </div>
          <div className="space-y-2.5 rounded-2xl bg-paper-2 p-4">
            {[
              ["Dana Whitfield", "Asked for the revised pricing", "2 days"],
              ["Marco Ruiz", "You promised the deck by Friday", "today"],
              ["Priya Shah", "Hasn't replied to your proposal", "5 days"],
            ].map(([name, reason, age], i) => (
              <motion.div key={name} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 * i }} className="rounded-xl bg-card p-3.5 shadow-[0_10px_30px_-24px_rgba(11,18,32,0.6)]">
                <div className="flex items-center justify-between text-[12px] text-muted"><span className="font-medium text-ink">{name}</span><span>{age}</span></div>
                <p className="mt-1 text-[14px]">{reason}</p>
              </motion.div>
            ))}
            <p className="pt-1 text-center text-[12px] text-muted">Example of what it finds</p>
          </div>
        </section>
      )}

      {data && data.connected.length > 0 && (
        <div className="mt-8 grid gap-8 [&>*]:min-w-0 lg:grid-cols-2">
          <Column title="You owe" hint="People waiting on you" items={youOwe} empty={data.lastScan ? "Nobody is waiting on you. Inbox closed." : "Scanning…"} onChange={update} />
          <Column title="Waiting on them" hint="Replies you're owed, 2+ days quiet" items={owed} empty={data.lastScan ? "No one owes you a reply right now." : "Scanning…"} onChange={update} />
        </div>
      )}

      {data && data.summary.locked > 0 && (
        <section className="mt-8 flex flex-col gap-4 rounded-[24px] bg-signal p-6 text-white md:flex-row md:items-center md:justify-between md:p-7">
          <div>
            <p className="text-[19px] font-semibold tracking-[-0.02em]">{data.summary.locked} more {data.summary.locked === 1 ? "thread is" : "threads are"} waiting on you.</p>
            <p className="mt-1 text-[14px] text-white/85">Pro shows every loop, drafts each reply in your voice and checks your inbox every morning.</p>
          </div>
          <Link href="/app/billing" className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-paper px-5 py-3 text-[14.5px] font-medium text-ink transition-transform hover:-translate-y-0.5 md:self-auto">
            <Sparkles className="size-4 text-signal" /> Unlock every thread
          </Link>
        </section>
      )}
    </div>
  );
}

function Stat({ value, label, tone }: { value: number; label: string; tone: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.06] px-4 py-3">
      <p className={cn("text-[30px] font-semibold tabular-nums tracking-[-0.04em]", tone)}>{value}</p>
      <p className="text-[12.5px] text-[#9aa7bd]">{label}</p>
    </div>
  );
}

function Column({ title, hint, items, empty, onChange }: { title: string; hint: string; items: Item[]; empty: string; onChange: (id: string, patch: Partial<Item> | null) => void }) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-[17px] font-semibold tracking-[-0.02em]">{title} <span className="ml-1 text-muted tabular-nums">{items.length}</span></h2>
        <p className="text-[12.5px] text-muted">{hint}</p>
      </div>
      {items.length ? (
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {items.map((item) => (item.locked ? <LockedCard key={item.id} item={item} /> : <LoopCard key={item.id} item={item} onChange={onChange} />))}
          </AnimatePresence>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-dashed border-line px-5 py-6 text-[14px] text-muted">
          <MailCheck className="size-5 text-moss" /> {empty}
        </div>
      )}
    </section>
  );
}

function LockedCard({ item }: { item: Item }) {
  return (
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative overflow-hidden rounded-2xl border border-line bg-card p-5">
      <div className="select-none blur-[5px]" aria-hidden>
        <div className="flex justify-between text-[12px] text-muted"><span className="font-medium text-ink">Someone important</span><span>{relativeTime(item.last_message_at)}</span></div>
        <p className="mt-2 text-[15px] font-medium">Is waiting for your answer on this</p>
        <p className="serif mt-1.5 text-[15px] italic text-ink-2">&ldquo;Could you send this over before the end of the week?&rdquo;</p>
      </div>
      <Link href="/app/billing" className="absolute inset-0 grid place-items-center bg-card/30">
        <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-[13px] font-medium text-paper"><Lock className="size-3.5" /> Unlock with Pro</span>
      </Link>
    </motion.div>
  );
}

function LoopCard({ item, onChange }: { item: Item; onChange: (id: string, patch: Partial<Item> | null) => void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [draft, setDraft] = useState<Action | null>(null);
  const [body, setBody] = useState("");
  const name = item.counterpart_name ?? item.counterpart_email ?? "Someone";
  const overdue = item.due_at && new Date(item.due_at) < new Date();

  useEffect(() => {
    if (item.status === "drafted" && item.action_id && !draft) {
      api<{ action: Action }>(`/api/actions/${item.action_id}`)
        .then(({ action }) => {
          if (["proposed", "failed"].includes(action.status)) {
            setDraft(action);
            setBody(action.payload.body ?? "");
          }
        })
        .catch(() => {});
    }
  }, [item.status, item.action_id, draft]);

  const op = async (kind: "draft" | "done" | "snooze" | "dismiss") => {
    setBusy(kind);
    try {
      if (kind === "draft") {
        const { action } = await api<{ action: Action }>(`/api/inbox-closer/${item.id}`, { method: "PATCH", json: { op: "draft" } });
        setDraft(action);
        setBody(action.payload.body ?? "");
        onChange(item.id, { status: "drafted", action_id: action.id });
      } else {
        await api(`/api/inbox-closer/${item.id}`, { method: "PATCH", json: { op: kind } });
        onChange(item.id, null);
        toast(kind === "done" ? "Loop closed" : kind === "snooze" ? "Snoozed until tomorrow" : "Dismissed");
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const deliver = async (mode: "send" | "draft") => {
    if (!draft) return;
    setBusy(mode);
    try {
      const { action } = await api<{ action: Action }>(`/api/actions/${draft.id}`, { method: "PATCH", json: { op: draft.status === "failed" ? "retry" : "approve", payload: { body, mode } } });
      if (action.status === "completed") {
        toast.success(mode === "send" ? `Reply sent to ${name}` : "Saved to your Gmail drafts");
        if (mode === "send") onChange(item.id, null);
        else setDraft(null);
      } else {
        toast.error(action.error ?? "That didn't go through. Check the reply and try again.");
        setDraft(action);
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const discard = async () => {
    if (!draft) return;
    await api(`/api/actions/${draft.id}`, { method: "PATCH", json: { op: "cancel" } }).catch(() => {});
    setDraft(null);
    onChange(item.id, { status: "open", action_id: null });
  };

  return (
    <motion.article layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} className="rounded-2xl border border-line bg-card p-5 transition-colors hover:border-ink/30">
      <div className="flex items-center justify-between gap-3 text-[12.5px]">
        <span className="flex min-w-0 items-center gap-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-signal-wash text-[12px] font-semibold text-signal-ink">{name.slice(0, 1).toUpperCase()}</span>
          <span className="truncate font-medium text-ink">{name}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-muted">
          {overdue ? <Badge tone="brick">Overdue</Badge> : item.due_at ? <Badge tone="amber">Due {relativeTime(item.due_at)}</Badge> : null}
          {relativeTime(item.last_message_at)}
        </span>
      </div>
      <p className="mt-3 text-[15.5px] font-medium leading-snug">{item.reason ?? item.subject}</p>
      {item.quote && <p className="serif mt-1.5 text-[15px] italic leading-snug text-ink-2">&ldquo;{item.quote}&rdquo;</p>}
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
        {item.subject && <span className="truncate">{item.subject}</span>}
        {item.related_note && item.related_capture_id && (
          <Link href={`/app/memory/${item.related_capture_id}`} className="rounded-full bg-amber-wash px-2 py-0.5 text-amber hover:underline">{item.related_note}</Link>
        )}
      </div>

      {draft ? (
        <div className="mt-4 rounded-xl bg-paper-2 p-3">
          <p className="mb-2 text-[12px] text-muted">Reply to {draft.payload.to ?? name} · edit anything before sending</p>
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} rows={Math.min(12, Math.max(5, body.split("\n").length + 1))} className="bg-card text-[14.5px]" />
          {draft.payload.missing?.length ? <p className="mt-2 text-[12.5px] text-amber">Fill in: {draft.payload.missing.join(" · ")}</p> : null}
          {draft.error && <p className="mt-2 text-[12.5px] text-brick">{draft.error}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="signal" loading={busy === "send"} disabled={!!busy || !body.trim()} onClick={() => deliver("send")}>Send reply</Button>
            {item.provider === "gmail" && <Button size="sm" variant="secondary" loading={busy === "draft"} disabled={!!busy} onClick={() => deliver("draft")}>Save to Gmail drafts</Button>}
            <Button size="sm" variant="ghost" disabled={!!busy} onClick={discard}>Discard</Button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {item.direction === "you_owe" ? (
            <Button size="sm" variant="signal" loading={busy === "draft"} disabled={!!busy} onClick={() => op("draft")}><Sparkles className="size-3.5" /> Draft reply</Button>
          ) : (
            <Button size="sm" variant="primary" loading={busy === "draft"} disabled={!!busy} onClick={() => op("draft")}><Sparkles className="size-3.5" /> Draft a nudge</Button>
          )}
          <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => op("done")}><Check className="size-3.5" /> Done</Button>
          <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => op("snooze")}><Clock className="size-3.5" /> Tomorrow</Button>
          <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => op("dismiss")} aria-label="Not a loop"><BellOff className="size-3.5" /></Button>
          {item.web_link && (
            <a href={item.web_link} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 text-[12.5px] text-muted hover:text-ink">
              Open <ArrowUpRight className="size-3.5" />
            </a>
          )}
        </div>
      )}
    </motion.article>
  );
}

export default function InboxCloserPage() {
  return (
    <Suspense>
      <InboxCloserInner />
    </Suspense>
  );
}
