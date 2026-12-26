"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Toggle } from "@/components/ui";
import { api } from "@/lib/client/api";

type Provider = "gmail" | "outlook";
type GroupKey = "to_reply" | "waiting" | "receipts" | "newsletters" | "notifications";
type Group = { provider: Provider; group: GroupKey; ids: string[]; samples: string[]; canArchive: boolean };
type Sender = { provider: Provider; email: string; name: string; count: number; latestId: string; subject: string; inboxIds: string[] };
type Result = { status: "done"; archived: number } | { status: "confirm_email"; to: string } | { status: "open_link"; url: string } | { status: "unavailable" };

const NAMES: Record<GroupKey, [string, string]> = {
  to_reply: ["To reply", "People waiting on you"],
  waiting: ["Waiting on them", "You’re owed an answer"],
  receipts: ["Receipts", "Orders, invoices and payments"],
  newsletters: ["Newsletters", "Mailing lists and offers"],
  notifications: ["Notifications", "Automatic updates from apps"],
};
const call = <T,>(json: unknown) => api<T>("/api/inbox-closer/tidy", { method: "POST", json });
const keyOf = (x: { provider: Provider; group?: string; email?: string }) => `${x.provider}:${x.group ?? x.email}`;

/** Sort and unsubscribe. Shows what would change first; nothing moves until a tap. */
export function InboxTidy() {
  const [data, setData] = useState<{ groups: Group[]; senders: Sender[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [archive, setArchive] = useState(false);
  const [sorted, setSorted] = useState<Record<string, { archived: boolean }>>({});
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [results, setResults] = useState<Record<string, Result>>({});

  const check = async () => {
    setLoading(true);
    try {
      setData(await call({ op: "preview" }));
      setSorted({});
      setPicked(new Set());
      setResults({});
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const sort = async (g: Group, undo = false) => {
    const key = keyOf(g);
    const archived = undo ? !!sorted[key]?.archived : archive && g.canArchive;
    setBusy(key);
    try {
      await call({ op: undo ? "undo" : "sort", provider: g.provider, group: g.group, ids: g.ids, archive: archived });
      setSorted((s) => {
        const next = { ...s };
        if (undo) delete next[key];
        else next[key] = { archived };
        return next;
      });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const leave = async (s: Sender, sendEmail = false) => {
    const result = await call<Result>({ op: "unsubscribe", provider: s.provider, sender: s.email, messageId: s.latestId, archiveIds: s.inboxIds, sendEmail });
    setResults((r) => ({ ...r, [keyOf(s)]: result }));
    setPicked((p) => new Set([...p].filter((k) => k !== keyOf(s))));
    return result;
  };

  const leavePicked = async () => {
    if (!data) return;
    setBusy("unsubscribe");
    let done = 0;
    let more = 0;
    try {
      // One at a time, so a problem stops the run instead of repeating.
      for (const s of data.senders.filter((x) => picked.has(keyOf(x)))) {
        if ((await leave(s)).status === "done") done++;
        else more++;
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      if (done) toast.success(`Unsubscribed from ${done} ${done === 1 ? "list" : "lists"}`);
      if (more) toast(`${more} ${more === 1 ? "needs" : "need"} one more step from you`);
      setBusy(null);
    }
  };

  const confirmEmail = async (s: Sender) => {
    setBusy(keyOf(s));
    try {
      await leave(s, true);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const toggle = (key: string) => setPicked((p) => {
    const next = new Set(p);
    if (!next.delete(key)) next.add(key);
    return next;
  });

  return (
    <section className="mt-10 rounded-[24px] border border-line bg-card p-5 md:p-7">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.03em]">Tidy the rest</h2>
          <p className="mt-1 max-w-xl text-[15px] text-ink-2">Sort your inbox into labels and leave mailing lists you never read. You see everything first. Nothing is ever deleted.</p>
        </div>
        <Button variant={data ? "secondary" : "primary"} loading={loading} disabled={!!busy} onClick={check} className="shrink-0 self-start md:self-auto">{data ? "Check again" : "See what can go"}</Button>
      </div>

      {data && (
        <div className="mt-7 grid gap-8 [&>*]:min-w-0 lg:grid-cols-2">
          <div>
            <h3 className="flex min-h-9 items-center text-[16px] font-semibold">Sort into labels</h3>
            {data.groups.length ? (
              <>
                <ul className="mt-3 divide-y divide-line border-y border-line">
                  {data.groups.map((g) => {
                    const key = keyOf(g);
                    const [name, hint] = NAMES[g.group];
                    return (
                      <li key={key} className="flex items-center justify-between gap-4 py-3.5">
                        <div className="min-w-0">
                          <p className="text-[15.5px] font-medium">{name} <span className="ml-1 text-muted tabular-nums">{g.ids.length}</span></p>
                          <p className="truncate text-[13.5px] text-muted">{g.samples.join(", ") || hint}</p>
                        </div>
                        {sorted[key] ? (
                          <span className="flex shrink-0 items-center gap-1 text-[13.5px] text-moss"><Check className="size-4" /> {sorted[key].archived ? "Archived" : "Labelled"}
                            <Button size="sm" variant="ghost" loading={busy === key} disabled={!!busy} onClick={() => sort(g, true)}><Undo2 className="size-3.5" /> Undo</Button>
                          </span>
                        ) : (
                          <Button size="sm" variant="secondary" loading={busy === key} disabled={!!busy} onClick={() => sort(g)} className="shrink-0">{archive && g.canArchive ? "Label & archive" : "Label"}</Button>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {data.groups.some((g) => g.canArchive) && <div className="mt-4"><Toggle checked={archive} onChange={setArchive} label="Also move them out of the inbox" description="Receipts, newsletters and notifications in Gmail. You can still find them under their label." /></div>}
              </>
            ) : <p className="mt-3 text-[15px] text-muted">Nothing left to sort.</p>}
          </div>

          <div>
            <div className="flex min-h-9 items-center justify-between gap-3">
              <h3 className="text-[16px] font-semibold">Leave mailing lists</h3>
              {picked.size > 0 && <Button size="sm" variant="signal" loading={busy === "unsubscribe"} disabled={!!busy} onClick={leavePicked}>Unsubscribe from {picked.size}</Button>}
            </div>
            {data.senders.some((s) => s.inboxIds.length) && <p className="mt-1 text-[13.5px] text-muted">Their emails in your Gmail inbox move to All Mail too.</p>}
            {data.senders.length ? (
              <ul className="mt-3 max-h-[440px] divide-y divide-line overflow-y-auto border-y border-line">
                {data.senders.map((s) => {
                  const key = keyOf(s);
                  const r = results[key];
                  return (
                    <li key={key} className="flex items-center gap-3 py-3">
                      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                        {!r && <input type="checkbox" checked={picked.has(key)} disabled={!!busy} onChange={() => toggle(key)} className="size-[18px] shrink-0 accent-signal" />}
                        <span className="min-w-0">
                          <span className="block truncate text-[15px] font-medium">{s.name}</span>
                          <span className="block truncate text-[13px] text-muted">{s.count} recent · {s.email}</span>
                        </span>
                      </label>
                      {r?.status === "done" && <span className="flex shrink-0 items-center gap-1 text-[13.5px] text-moss"><Check className="size-4" /> Unsubscribed</span>}
                      {r?.status === "confirm_email" && <Button size="sm" variant="secondary" loading={busy === key} disabled={!!busy} onClick={() => confirmEmail(s)} title={`Sends to ${r.to}`} className="shrink-0">Send request</Button>}
                      {r?.status === "open_link" && <a href={r.url} target="_blank" rel="noreferrer noopener" className="inline-flex shrink-0 items-center gap-1 text-[13.5px] font-medium text-signal-ink">Finish on their site <ArrowUpRight className="size-3.5" /></a>}
                      {r?.status === "unavailable" && <span className="shrink-0 text-[13px] text-muted">No unsubscribe link</span>}
                    </li>
                  );
                })}
              </ul>
            ) : <p className="mt-3 text-[15px] text-muted">No mailing lists in your recent mail.</p>}
            {Object.values(results).some((r) => r.status === "confirm_email") && <p className="mt-3 text-[13.5px] text-muted">“Send request” emails the sender from your own address, because that’s the only way they accept it.</p>}
          </div>
        </div>
      )}
    </section>
  );
}
