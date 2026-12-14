"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, CalendarCheck2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Slots = Record<string, string[]>;

export function BookingWidget({ handle, durations, ownerName }: { handle: string; durations: number[]; ownerName: string }) {
  const [duration, setDuration] = useState(durations[0]);
  const [slots, setSlots] = useState<Slots | null>(null);
  const [available, setAvailable] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [day, setDay] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", note: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ start: string } | null>(null);
  const [reload, setReload] = useState(0);
  const tz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/book/${handle}?duration=${duration}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error ?? "Couldn't load times.");
        return data as { slots: Slots; available: boolean };
      })
      .then((data) => {
        if (cancelled) return;
        // Regroup by the visitor's own local date.
        const local: Slots = {};
        for (const iso of Object.values(data.slots).flat()) {
          const key = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
          (local[key] ??= []).push(iso);
        }
        setSlots(local);
        setAvailable(data.available);
        setDay((d) => (d && local[d] ? d : Object.keys(local).sort()[0] ?? null));
        setError(null);
      })
      .catch((e) => !cancelled && setError((e as Error).message));
    return () => {
      cancelled = true;
    };
  }, [handle, duration, tz, reload]);

  const days = slots ? Object.keys(slots).sort() : [];
  const fmtDay = (d: string) => new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
  const fmtTime = (iso: string) => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date(iso));
  const fmtFull = (iso: string) => new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date(iso));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!picked) return;
    setBusy(true);
    setError(null);
    try {
      const r = await fetch(`/api/book/${handle}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start: picked, duration, name: form.name, email: form.email, note: form.note || undefined, website: form.website || undefined }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Couldn't book that time.");
      setDone({ start: picked });
    } catch (err) {
      setError((err as Error).message);
      if (/taken/i.test((err as Error).message)) {
        setPicked(null);
        setReload((n) => n + 1);
      }
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid place-items-center rounded-[26px] border border-line bg-card p-10 text-center">
        <span className="grid size-14 place-items-center rounded-full bg-moss text-white"><CalendarCheck2 className="size-7" /></span>
        <h2 className="mt-5 text-[28px] font-semibold tracking-[-0.03em]">You&apos;re booked.</h2>
        <p className="mt-2 text-[16px] text-ink-2">{fmtFull(done.start)} with {ownerName}.</p>
        <p className="mt-1 text-[14px] text-muted">A calendar invite with the video link is on its way to {form.email}.</p>
      </motion.section>
    );
  }

  return (
    <section className="rounded-[26px] border border-line bg-card p-5 md:p-7">
      {durations.length > 1 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {durations.map((d) => (
            <button key={d} onClick={() => { setDuration(d); setPicked(null); }} className={cn("rounded-full border px-4 py-2 text-[14px] transition-colors", d === duration ? "border-ink bg-ink text-paper" : "border-line hover:border-ink")}>
              {d} min
            </button>
          ))}
        </div>
      )}
      {error && <p className="mb-4 rounded-xl bg-brick-wash px-4 py-3 text-[14px] text-brick">{error}</p>}
      {!slots ? (
        <div className="grid h-64 place-items-center text-muted"><Loader2 className="size-6 animate-spin" /></div>
      ) : !available || !days.length ? (
        <div className="grid h-64 place-items-center text-center text-[15px] text-muted">No open times in the next couple of weeks. Try again soon.</div>
      ) : (
        <AnimatePresence mode="wait">
          {!picked ? (
            <motion.div key="pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="label">Pick a day</p>
              <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2 quiet-scroll">
                {days.map((d) => (
                  <button key={d} onClick={() => setDay(d)} className={cn("shrink-0 rounded-2xl border px-4 py-3 text-left transition-colors", d === day ? "border-signal bg-signal-wash" : "border-line hover:border-ink")}>
                    <span className="block text-[13px] text-muted">{fmtDay(d).split(",")[0]}</span>
                    <span className="block text-[15px] font-medium">{fmtDay(d).split(", ")[1]}</span>
                    <span className="mt-0.5 block text-[11.5px] text-muted">{slots[d].length} times</span>
                  </button>
                ))}
              </div>
              {day && (
                <>
                  <p className="label mt-6">Pick a time · {duration} min</p>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {slots[day].map((iso) => (
                      <button key={iso} onClick={() => setPicked(iso)} className="rounded-xl border border-line py-3 text-[14.5px] font-medium tabular-nums transition-colors hover:border-signal hover:bg-signal hover:text-white">
                        {fmtTime(iso)}
                      </button>
                    ))}
                  </div>
                  <p className="mt-4 text-[12.5px] text-muted">Times in {tz.replace(/_/g, " ")}</p>
                </>
              )}
            </motion.div>
          ) : (
            <motion.form key="form" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} onSubmit={submit} className="space-y-4">
              <button type="button" onClick={() => setPicked(null)} className="inline-flex items-center gap-1.5 text-[14px] text-muted hover:text-ink"><ArrowLeft className="size-4" /> Change time</button>
              <p className="text-[22px] font-semibold tracking-[-0.03em]">{fmtFull(picked)}</p>
              <label className="block">
                <span className="text-[13px] font-medium">Your name</span>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-line px-3.5 text-[16px] outline-none focus:border-ink" autoComplete="name" />
              </label>
              <label className="block">
                <span className="text-[13px] font-medium">Email for the invite</span>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1.5 h-12 w-full rounded-xl border border-line px-3.5 text-[16px] outline-none focus:border-ink" autoComplete="email" />
              </label>
              <label className="block">
                <span className="text-[13px] font-medium">Anything to prepare? <span className="text-muted">(optional)</span></span>
                <textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} rows={3} className="mt-1.5 w-full rounded-xl border border-line px-3.5 py-3 text-[16px] outline-none focus:border-ink" />
              </label>
              <input tabIndex={-1} aria-hidden autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="hidden" name="website" />
              <button disabled={busy} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-signal text-[16px] font-medium text-white transition-transform hover:-translate-y-0.5 disabled:opacity-60">
                {busy && <Loader2 className="size-4 animate-spin" />} Book {duration} minutes
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      )}
    </section>
  );
}
