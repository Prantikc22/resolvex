"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Mail, MessageSquare, RefreshCw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useMe } from "@/components/app/AppShell";
import { CaptureStatus, KIND_META, KindIcon, formatWhen } from "@/components/app/bits";
import { PlanCard } from "@/components/app/PlanCard";
import { Badge, Button, Card, Dialog, ErrorNote, Skeleton, Toggle } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { formatTimestamp } from "@/lib/text/chunk";
import { cn, formatDuration } from "@/lib/utils";

type Detail = {
  capture: {
    id: string;
    kind: string;
    title: string;
    content: string;
    summary: string | null;
    insights: {
      decisions?: { text: string; quote?: string }[];
      action_items?: { task: string; owner?: string | null; due?: string | null; mine?: boolean }[];
      open_questions?: string[];
      follow_up?: { needed: boolean; to?: string | null; why?: string | null };
      dates?: { what: string; when: string }[];
    };
    segments: { start_ms?: number | null; speaker?: string | null; text: string }[];
    status: string;
    error: string | null;
    duration_seconds: number | null;
    occurred_at: string;
    include_in_memory: boolean;
    language: string | null;
    metadata: { engine?: string; consent_confirmed?: boolean; file_name?: string };
  };
  entities: { id: string; kind: string; name: string }[];
  memories: { id: string; kind: string; content: string; status: string; source_quote: string | null }[];
  tasks: { id: string; title: string; status: string; due_at: string | null; due_has_time: boolean; owner_name: string | null; source_quote: string | null; is_commitment: boolean }[];
  actions: { id: string; kind: string; title: string; status: string; plan_id: string }[];
};

export default function CapturePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { me } = useMe();
  const { data, error, loading, reload, setData } = useApi<Detail>(`/api/captures/${id}`);
  const [planId, setPlanId] = useState<string | null>(null);
  const [planning, setPlanning] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const tz = me?.user.timezone;
  const capture = data?.capture;

  // Poll while the server is still working on it.
  useEffect(() => {
    if (!capture || !["processing", "uploading"].includes(capture.status)) return;
    const t = window.setInterval(reload, 4000);
    return () => window.clearInterval(t);
  }, [capture, reload]);

  // Jump to a cited moment (#t-<ms>).
  useEffect(() => {
    if (!capture || typeof window === "undefined" || !window.location.hash.startsWith("#t-")) return;
    const target = Number(window.location.hash.slice(3));
    const segs = capture.segments ?? [];
    let best = 0;
    segs.forEach((s, i) => {
      if ((s.start_ms ?? 0) <= target) best = i;
    });
    document.getElementById(`seg-${best}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [capture]);

  if (loading && !data) return <div className="space-y-4"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;
  if (error) return <ErrorNote message={error.message} onRetry={reload} />;
  if (!capture) return null;

  const insights = capture.insights ?? {};
  const isAudio = ["meeting", "voice_note", "recording"].includes(capture.kind);
  const hasVoices = capture.segments?.some((s) => s.speaker?.startsWith("Voice"));

  const draftFollowUp = async () => {
    setPlanning(true);
    try {
      const plan = await api<{ planId: string }>("/api/actions/plan", {
        method: "POST",
        json: { instruction: `Prepare a concise follow-up email for "${capture.title}" summarising decisions and next steps${insights.follow_up?.to ? ` to ${insights.follow_up.to}` : ""}.`, captureId: capture.id },
      });
      setPlanId(plan.planId);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setPlanning(false);
    }
  };

  const setTask = async (taskId: string, status: "open" | "dismissed") => {
    setData({ ...data!, tasks: data!.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)) });
    await api(`/api/tasks/${taskId}`, { method: "PATCH", json: { status } }).catch((e) => toast.error(e.message));
  };

  const setMemory = async (memoryId: string, status: "confirmed" | "rejected") => {
    setData({ ...data!, memories: data!.memories.map((m) => (m.id === memoryId ? { ...m, status } : m)).filter((m) => m.status !== "rejected") });
    await api(`/api/memories/${memoryId}`, { method: "PATCH", json: { status } }).catch((e) => toast.error(e.message));
  };

  return (
    <div>
      <Link href="/app/memory" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Memory
      </Link>
      <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
            <KindIcon kind={capture.kind} className="size-4" />
            {KIND_META[capture.kind]?.label} · {formatWhen(capture.occurred_at, tz)}
            {capture.duration_seconds ? ` · ${formatDuration(capture.duration_seconds)}` : ""}
            <CaptureStatus status={capture.status} />
          </div>
          <h1
            className="mt-2 text-[28px] font-semibold tracking-[-0.035em] outline-none md:text-[34px]"
            contentEditable
            suppressContentEditableWarning
            onBlur={async (e) => {
              const title = e.currentTarget.textContent?.trim();
              if (title && title !== capture.title) {
                await api(`/api/captures/${capture.id}`, { method: "PATCH", json: { title } }).catch((err) => toast.error(err.message));
              }
            }}
          >
            {capture.title}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {capture.status === "ready" && (capture.summary || capture.content.length > 120) && (
            <Button onClick={draftFollowUp} loading={planning}>
              <Mail className="size-4" /> Draft follow-up
            </Button>
          )}
          <Button variant="secondary" onClick={() => router.push(`/app/ask?q=${encodeURIComponent(`About "${capture.title}": `)}`)}>
            <MessageSquare className="size-4" /> Ask
          </Button>
          <Button variant="ghost" onClick={() => setConfirmDelete(true)} aria-label="Delete">
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      {capture.status === "processing" && (
        <Card className="mt-6 flex items-center gap-3 border-amber-wash bg-amber-wash/40 p-4 text-[14px] text-amber">
          <span className="size-3 animate-spin rounded-full border-2 border-amber border-t-transparent" />
          Transcribing and extracting decisions, tasks and people. This page updates by itself.
        </Card>
      )}
      {capture.status === "failed" && (
        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-brick-wash bg-brick-wash/40 p-4 text-[14px] text-brick md:flex-row md:items-center md:justify-between">
          <span>{capture.error ?? "Processing failed."} Your transcript is safe.</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={async () => {
              try {
                await api(`/api/captures/${capture.id}/process`, { method: "POST" });
                void reload();
              } catch (err) {
                toast.error((err as Error).message);
              }
            }}
          >
            <RefreshCw className="size-4" /> Process again
          </Button>
        </div>
      )}

      {planId && (
        <div className="mt-6">
          <p className="label mb-2">Follow-up</p>
          <PlanCard planId={planId} />
        </div>
      )}

      <div className="mt-8 grid gap-8 [&>*]:min-w-0 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-8">
          {capture.summary && (
            <section>
              <p className="label">Summary</p>
              <p className="mt-3 text-[16px] leading-relaxed">{capture.summary}</p>
              <p className="mt-2 text-[12px] text-muted">AI-generated from the transcript. Check important details against the source below.</p>
            </section>
          )}
          {!!insights.decisions?.length && (
            <section>
              <p className="label">Decisions</p>
              <ul className="mt-3 space-y-2">
                {insights.decisions.map((d, i) => (
                  <li key={i} className="rounded-xl border border-line bg-card px-4 py-3">
                    <p className="text-[14.5px]">{d.text}</p>
                    {d.quote && <p className="serif mt-1 text-[14px] text-muted italic">“{d.quote}”</p>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!!insights.open_questions?.length && (
            <section>
              <p className="label">Open questions</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[14.5px]">
                {insights.open_questions.map((q, i) => <li key={i}>{q}</li>)}
              </ul>
            </section>
          )}

          <section>
            <div className="flex items-baseline justify-between">
              <p className="label">{isAudio ? "Transcript" : "Content"}</p>
              {capture.metadata?.engine && <span className="mono text-[11px] text-muted">{capture.metadata.engine === "local" ? "transcribed on device" : "transcribed in the cloud"}{capture.language ? ` · ${capture.language}` : ""}</span>}
            </div>
            {hasVoices && <p className="mt-2 text-[12px] text-muted">Voice labels (Voice A, B…) are automatic and may be imperfect. “You” and “Others” come from separate audio channels in the Mac app.</p>}
            <div className="mt-3 max-h-[640px] overflow-y-auto rounded-2xl border border-line bg-card p-5 quiet-scroll">
              {capture.segments?.length ? (
                <div className="space-y-3">
                  {capture.segments.map((s, i) => (
                    <p key={i} id={`seg-${i}`} className="grid grid-cols-[52px_1fr] gap-2 text-[14.5px] leading-relaxed target:bg-signal-wash">
                      <span className="mono pt-0.5 text-[11px] text-muted">{formatTimestamp(s.start_ms ?? 0)}</span>
                      <span>
                        {s.speaker && <span className={cn("mr-1", s.speaker === "You" ? "font-medium" : "text-muted")}>{s.speaker} —</span>}
                        {s.text}
                      </span>
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap">{capture.content || <span className="text-muted">No transcript yet.</span>}</p>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-8">
          <section>
            <p className="label">Action items</p>
            <ul className="mt-3 space-y-2">
              {data!.tasks.length === 0 && <p className="text-[13.5px] text-muted">{capture.status === "ready" ? "None found." : "—"}</p>}
              {data!.tasks.map((t) => (
                <li key={t.id} className={cn("rounded-xl border bg-card px-4 py-3", t.status === "suggested" ? "border-dashed border-ink-2" : "border-line", t.status === "dismissed" && "opacity-50")}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[14px]">{t.title}</p>
                      <p className="mt-0.5 text-[12px] text-muted">
                        {t.owner_name ? `${t.owner_name} · ` : ""}
                        {t.due_at ? `due ${formatWhen(t.due_at, tz, t.due_has_time)}` : "no due date"}
                        {t.status === "suggested" ? " · suggested" : t.status === "open" ? " · in your tasks" : ""}
                      </p>
                    </div>
                    {t.status === "suggested" && (
                      <div className="flex shrink-0 gap-1">
                        <button onClick={() => setTask(t.id, "open")} className="grid size-7 place-items-center rounded-full border border-line hover:border-moss hover:text-moss" aria-label="Add to tasks"><Check className="size-3.5" /></button>
                        <button onClick={() => setTask(t.id, "dismissed")} className="grid size-7 place-items-center rounded-full border border-line hover:border-brick hover:text-brick" aria-label="Dismiss"><X className="size-3.5" /></button>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
            {!!insights.action_items?.filter((a) => a.owner && !a.mine).length && (
              <div className="mt-4">
                <p className="text-[12.5px] font-medium text-ink-2">Owned by others</p>
                <ul className="mt-1.5 space-y-1 text-[13.5px] text-muted">
                  {insights.action_items.filter((a) => a.owner && !a.mine).map((a, i) => <li key={i}>{a.owner}: {a.task}{a.due ? ` (${a.due})` : ""}</li>)}
                </ul>
              </div>
            )}
          </section>

          {data!.memories.length > 0 && (
            <section>
              <p className="label">Learned</p>
              <ul className="mt-3 space-y-2">
                {data!.memories.map((m) => (
                  <li key={m.id} className="flex items-start justify-between gap-3 text-[13.5px]">
                    <span>
                      <Badge tone={m.status === "confirmed" ? "ink" : "neutral"} className="mr-2">{m.kind}</Badge>
                      {m.content}
                    </span>
                    {m.status === "suggested" && (
                      <span className="flex shrink-0 gap-1">
                        <button onClick={() => setMemory(m.id, "confirmed")} className="grid size-6 place-items-center rounded-full border border-line hover:border-moss hover:text-moss" aria-label="Confirm"><Check className="size-3" /></button>
                        <button onClick={() => setMemory(m.id, "rejected")} className="grid size-6 place-items-center rounded-full border border-line hover:border-brick hover:text-brick" aria-label="Reject"><X className="size-3" /></button>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {data!.entities.length > 0 && (
            <section>
              <p className="label">People & projects</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {data!.entities.map((e) => (
                  <Link key={e.id} href={`/app/people/${e.id}`} className="rounded-full border border-line px-3 py-1 text-[13px] hover:border-ink">
                    {e.name}
                    <span className="ml-1.5 text-[11px] text-muted">{e.kind}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {data!.actions.length > 0 && (
            <section>
              <p className="label">Actions from this</p>
              <ul className="mt-3 space-y-1 text-[13.5px]">
                {data!.actions.map((a) => (
                  <li key={a.id}>
                    <Link href={`/app/tasks?tab=actions&plan=${a.plan_id}`} className="flex justify-between gap-2 hover:underline">
                      <span className="truncate">{a.title}</span>
                      <span className="mono text-[11px] text-muted">{a.status}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="rounded-2xl border border-line">
            <div className="px-4">
              <Toggle
                checked={capture.include_in_memory}
                onChange={async (v) => {
                  setData({ ...data!, capture: { ...capture, include_in_memory: v } });
                  await api(`/api/captures/${capture.id}`, { method: "PATCH", json: { includeInMemory: v } });
                }}
                label="Use in answers"
                description="When off, this stays in your library but isn't used to answer questions or plan actions."
              />
            </div>
            {capture.kind === "meeting" && (
              <p className="border-t border-line px-4 py-3 text-[12px] text-muted">{capture.metadata?.consent_confirmed ? "You confirmed participants were informed before recording." : "Recorded without a consent confirmation."}</p>
            )}
          </section>
        </aside>
      </div>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete permanently?">
        <p className="text-[14.5px] text-ink-2">This deletes the transcript, any stored audio, and the memories and suggested tasks that came only from it. Tasks you accepted stay. This can&apos;t be undone.</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmDelete(false)}>Cancel</Button>
          <Button
            variant="danger"
            onClick={async () => {
              try {
                await api(`/api/captures/${capture.id}`, { method: "DELETE" });
                toast("Deleted");
                router.push("/app/memory");
              } catch (err) {
                toast.error((err as Error).message);
              }
            }}
          >
            Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
