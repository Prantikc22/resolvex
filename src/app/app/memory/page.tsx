"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { BookOpen, Check, FileUp, NotebookPen, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { CaptureStatus, KIND_META, KindIcon, formatWhen } from "@/components/app/bits";
import { Badge, Button, Dialog, Empty, ErrorNote, Input, Skeleton, Tabs, Textarea } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { formatTimestamp } from "@/lib/text/chunk";
import { cn, formatDuration, relativeTime } from "@/lib/utils";

type Capture = { id: string; kind: string; title: string; summary: string | null; status: string; occurred_at: string; duration_seconds: number | null; preview: string };
type Memory = { id: string; kind: string; content: string; status: string; origin: string; source_quote: string | null; source_capture_id: string | null; created_at: string; captures: { title: string } | null };
type Result = { ref: number; captureId: string; title: string; kind: string; occurredAt: string; startMs: number | null; excerpt: string; memoryId?: string };

type Tab = "library" | "memories" | "review";
const FILTERS = ["all", "meeting", "voice_note", "note", "document", "recording"];

function MemoryInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || "library");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [searchResults, setResults] = useState<Result[] | null>(null);
  const results = query.trim() ? searchResults : null;
  const [searching, setSearching] = useState(false);
  const [newNote, setNewNote] = useState(params.get("new") === "note");
  const [importing, setImporting] = useState(params.get("new") === "import");

  const library = useApi<{ captures: Capture[] }>(tab === "library" ? `/api/captures?limit=60${filter !== "all" ? `&kind=${filter}` : ""}` : null);
  const memories = useApi<{ memories: Memory[] }>(tab === "memories" ? "/api/memories?status=confirmed" : tab === "review" ? "/api/memories?status=suggested" : null);
  const suggestedCount = useApi<{ memories: Memory[] }>("/api/memories?status=suggested");

  useEffect(() => {
    if (!query.trim()) return;
    const id = window.setTimeout(async () => {
      setSearching(true);
      try {
        const data = await api<{ results: Result[] }>(`/api/memory/search?q=${encodeURIComponent(query)}`);
        setResults(data.results);
      } catch (err) {
        toast.error((err as Error).message);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => window.clearTimeout(id);
  }, [query]);

  const review = async (memory: Memory, status: "confirmed" | "rejected") => {
    memories.setData({ memories: (memories.data?.memories ?? []).filter((m) => m.id !== memory.id) });
    await api(`/api/memories/${memory.id}`, { method: "PATCH", json: { status } }).catch((e) => toast.error(e.message));
    void suggestedCount.reload();
  };

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-[30px] font-semibold tracking-[-0.035em] md:text-[36px]">Memory</h1>
          <p className="mt-1 text-[14.5px] text-muted">Everything you&apos;ve captured, and what ResolveX learned from it.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setImporting(true)}>
            <FileUp className="size-4" /> Import
          </Button>
          <Button onClick={() => setNewNote(true)}>
            <Plus className="size-4" /> Note
          </Button>
        </div>
      </div>

      <div className="relative mt-6">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search across meetings, notes and documents…" className="h-12 rounded-2xl pl-11 text-[15px]" />
        {query && (
          <button onClick={() => setQuery("")} className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-paper-2" aria-label="Clear search">
            <X className="size-4" />
          </button>
        )}
      </div>

      {results !== null ? (
        <div className="mt-6">
          <div className="flex items-baseline justify-between">
            <p className="label">{searching ? "Searching…" : `${results.length} matches`}</p>
            {query && (
              <button onClick={() => router.push(`/app/ask?q=${encodeURIComponent(query)}`)} className="text-[13px] text-ink-2 underline underline-offset-4">
                Ask about this instead
              </button>
            )}
          </div>
          <ul className="mt-3 space-y-2">
            {results.map((r) => (
              <li key={`${r.ref}`}>
                <Link href={`/app/memory/${r.captureId}${r.startMs != null ? `#t-${r.startMs}` : ""}`} className="block rounded-xl border border-line bg-card px-4 py-3 transition-colors hover:border-ink">
                  <div className="flex items-center gap-2 text-[12px] text-muted">
                    <KindIcon kind={r.kind} className="size-3.5" />
                    <span className="font-medium text-ink">{r.title}</span>· {formatWhen(r.occurredAt, undefined, false)}
                    {r.startMs != null && <span className="mono">· {formatTimestamp(r.startMs)}</span>}
                    {r.memoryId && <Badge>memory</Badge>}
                  </div>
                  <p className="mt-1.5 line-clamp-3 text-[14px] text-ink-2">{r.excerpt}</p>
                </Link>
              </li>
            ))}
            {!searching && results.length === 0 && <p className="text-[14px] text-muted">Nothing matched. Try different words — or capture something about it first.</p>}
          </ul>
        </div>
      ) : (
        <>
          <div className="mt-6">
            <Tabs<Tab>
              value={tab}
              onChange={setTab}
              items={[
                { value: "library", label: "Library" },
                { value: "memories", label: "Saved memories" },
                { value: "review", label: "To review", count: suggestedCount.data?.memories.length },
              ]}
            />
          </div>

          {tab === "library" && (
            <>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {FILTERS.map((f) => (
                  <button key={f} onClick={() => setFilter(f)} className={cn("rounded-full px-3 py-1 text-[13px] transition-colors", filter === f ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2")}>
                    {f === "all" ? "All" : KIND_META[f]?.label}
                  </button>
                ))}
              </div>
              {library.error && <div className="mt-4"><ErrorNote message={library.error.message} onRetry={library.reload} /></div>}
              <div className="mt-4 grid gap-2 [&>*]:min-w-0 md:grid-cols-2">
                {library.loading && !library.data && [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}
                {library.data?.captures.map((c, i) => (
                  <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.03 }}>
                    <Link href={`/app/memory/${c.id}`} className="flex h-full flex-col rounded-2xl border border-line bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-ink">
                      <div className="flex items-center gap-2 text-[12px] text-muted">
                        <KindIcon kind={c.kind} className="size-3.5" />
                        {KIND_META[c.kind]?.label} · {relativeTime(c.occurred_at)}
                        {c.duration_seconds ? ` · ${formatDuration(c.duration_seconds)}` : ""}
                        <span className="ml-auto"><CaptureStatus status={c.status} /></span>
                      </div>
                      <p className="mt-2 text-[15px] font-medium tracking-[-0.01em]">{c.title}</p>
                      <p className="mt-1 line-clamp-2 text-[13.5px] text-ink-2">{c.preview || "No content yet."}</p>
                    </Link>
                  </motion.div>
                ))}
              </div>
              {library.data?.captures.length === 0 && (
                <div className="mt-4">
                  <Empty icon={<BookOpen className="size-6" />} title="Nothing captured yet" body="Record a meeting, save a voice note, write a note or import a document. ResolveX organises it into searchable memory." action={<Link href="/app/record" className="rounded-full bg-ink px-4 py-2 text-[14px] text-paper">Record something</Link>} />
                </div>
              )}
            </>
          )}

          {(tab === "memories" || tab === "review") && (
            <div className="mt-5">
              {tab === "review" && <p className="mb-4 text-[13.5px] text-muted">These were inferred automatically. Confirm the ones that are right — confirmed memories are treated as facts in answers; unconfirmed ones are always flagged as suggestions.</p>}
              {tab === "memories" && <AddMemory onAdded={memories.reload} />}
              <ul className="space-y-2">
                {memories.loading && !memories.data && <Skeleton className="h-20" />}
                {memories.data?.memories.map((m) => (
                  <li key={m.id} className="rounded-xl border border-line bg-card px-4 py-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge tone={m.kind === "decision" ? "ink" : m.kind === "commitment" ? "signal" : "neutral"}>{m.kind}</Badge>
                          {m.origin === "user" && <Badge tone="moss">you added</Badge>}
                        </div>
                        <p className="mt-2 text-[14.5px]">{m.content}</p>
                        {m.source_quote && <p className="serif mt-1 text-[14px] text-muted italic">“{m.source_quote}”</p>}
                        {m.source_capture_id && m.captures && (
                          <Link href={`/app/memory/${m.source_capture_id}`} className="mt-1.5 inline-block text-[12px] text-muted underline underline-offset-2 hover:text-ink">
                            from {m.captures.title}
                          </Link>
                        )}
                      </div>
                      <div className="flex shrink-0 gap-1">
                        {tab === "review" ? (
                          <>
                            <button onClick={() => review(m, "confirmed")} className="grid size-8 place-items-center rounded-full border border-line hover:border-moss hover:text-moss" aria-label="Confirm">
                              <Check className="size-4" />
                            </button>
                            <button onClick={() => review(m, "rejected")} className="grid size-8 place-items-center rounded-full border border-line hover:border-brick hover:text-brick" aria-label="Reject">
                              <X className="size-4" />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={async () => {
                              await api(`/api/memories/${m.id}`, { method: "DELETE" });
                              memories.setData({ memories: memories.data!.memories.filter((x) => x.id !== m.id) });
                              toast("Memory deleted");
                            }}
                            className="grid size-8 place-items-center rounded-full text-muted hover:text-brick"
                            aria-label="Delete memory"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
                {memories.data?.memories.length === 0 && <p className="py-6 text-[14px] text-muted">{tab === "review" ? "Nothing to review." : "No saved memories yet."}</p>}
              </ul>
            </div>
          )}
        </>
      )}

      <NewNoteDialog open={newNote} onClose={() => setNewNote(false)} onSaved={(id) => router.push(`/app/memory/${id}`)} />
      <ImportDialog open={importing} onClose={() => setImporting(false)} onSaved={(id) => router.push(`/app/memory/${id}`)} />
    </div>
  );
}

function AddMemory({ onAdded }: { onAdded: () => void }) {
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mb-4 flex gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!value.trim()) return;
        setBusy(true);
        try {
          await api("/api/memories", { method: "POST", json: { content: value, kind: "fact" } });
          setValue("");
          onAdded();
        } catch (err) {
          toast.error((err as Error).message);
        } finally {
          setBusy(false);
        }
      }}
    >
      <Input value={value} onChange={(e) => setValue(e.target.value)} placeholder="Something ResolveX should always remember — “Dana prefers calls before 11am”" />
      <Button loading={busy}>Remember</Button>
    </form>
  );
}

function NewNoteDialog({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (id: string) => void }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onClose={onClose} title="New note" wide>
      <div className="space-y-3">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" />
        <Textarea rows={10} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write or paste notes. Longer notes are summarised and their decisions and tasks extracted." />
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-1.5 text-[12px] text-muted"><NotebookPen className="size-3.5" /> Added to memory</p>
          <Button
            loading={busy}
            disabled={!content.trim()}
            onClick={async () => {
              setBusy(true);
              try {
                const { capture } = await api<{ capture: { id: string } }>("/api/captures", { method: "POST", json: { kind: "note", title: title || undefined, content, clientId: crypto.randomUUID() } });
                onSaved(capture.id);
              } catch (err) {
                toast.error((err as Error).message);
              } finally {
                setBusy(false);
              }
            }}
          >
            Save note
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

function ImportDialog({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (id: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onClose={onClose} title="Import a document">
      <label className={cn("flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-ink-2 px-6 py-10 text-center hover:bg-card", busy && "pointer-events-none opacity-60")}>
        <FileUp className="size-6 text-muted" />
        <span className="mt-3 text-[15px] font-medium">{busy ? "Importing…" : "Choose a file"}</span>
        <span className="mt-1 text-[12.5px] text-muted">PDF, DOCX, TXT, Markdown, CSV, or VTT/SRT meeting transcripts · up to 4 MB</span>
        <input
          type="file"
          className="sr-only"
          accept=".pdf,.docx,.txt,.md,.markdown,.csv,.vtt,.srt,.json,.html"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setBusy(true);
            const form = new FormData();
            form.set("file", file);
            try {
              const { capture } = await api<{ capture: { id: string } }>("/api/captures/import", { method: "POST", body: form });
              onSaved(capture.id);
            } catch (err) {
              toast.error((err as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      <p className="mt-3 text-[12.5px] text-muted">For audio files, use Record → Upload recording.</p>
    </Dialog>
  );
}

export default function MemoryPage() {
  return (
    <Suspense>
      <MemoryInner />
    </Suspense>
  );
}
