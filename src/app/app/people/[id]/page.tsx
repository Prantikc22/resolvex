"use client";

import Link from "next/link";
import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { KindIcon, formatWhen } from "@/components/app/bits";
import { Badge, Button, ErrorNote, Input, Skeleton, Textarea } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";

type Detail = {
  entity: { id: string; kind: string; name: string; email: string | null; notes: string | null };
  captures: { id: string; kind: string; title: string; summary: string | null; occurred_at: string }[];
  memories: { id: string; kind: string; content: string; status: string; source_capture_id: string | null }[];
  tasks: { id: string; title: string; status: string; due_at: string | null; is_commitment: boolean }[];
};

export default function EntityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data, error, loading, reload } = useApi<Detail>(`/api/entities/${id}`);
  const [saving, setSaving] = useState(false);
  if (loading && !data) return <Skeleton className="h-64" />;
  if (error) return <ErrorNote message={error.message} onRetry={reload} />;
  if (!data) return null;
  const { entity } = data;

  return (
    <div>
      <Link href="/app/people" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-ink"><ArrowLeft className="size-4" /> People & projects</Link>
      <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="label">{entity.kind}</p>
          <h1 className="mt-1 text-[32px] font-semibold tracking-[-0.035em]">{entity.name}</h1>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => router.push(`/app/ask?q=${encodeURIComponent(`Summarise everything about ${entity.name}`)}`)}>
            <MessageSquare className="size-4" /> Summarise everything
          </Button>
          <Button
            variant="ghost"
            aria-label="Delete"
            onClick={async () => {
              if (!confirm(`Remove ${entity.name}? Captures stay; only this entry and its links are removed.`)) return;
              await api(`/api/entities/${entity.id}`, { method: "DELETE" });
              router.push("/app/people");
            }}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 [&>*]:min-w-0 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-8">
          <section>
            <p className="label">Open items</p>
            <ul className="mt-3 space-y-1.5">
              {data.tasks.length === 0 && <p className="text-[13.5px] text-muted">Nothing open.</p>}
              {data.tasks.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 text-[14px]">
                  <span>{t.title} {t.is_commitment && <Badge tone="signal">you promised</Badge>} {t.status === "suggested" && <Badge>suggested</Badge>}</span>
                  {t.due_at && <span className="mono text-[11.5px] text-muted">{formatWhen(t.due_at, undefined, false)}</span>}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <p className="label">Timeline</p>
            <ol className="mt-3 border-l border-line pl-5">
              {data.captures.map((c) => (
                <li key={c.id} className="relative pb-5">
                  <span className="absolute top-1.5 -left-[25px] size-2 rounded-full bg-ink" />
                  <Link href={`/app/memory/${c.id}`} className="group block">
                    <p className="flex items-center gap-2 text-[12px] text-muted"><KindIcon kind={c.kind} className="size-3.5" /> {formatWhen(c.occurred_at)}</p>
                    <p className="mt-0.5 text-[15px] font-medium group-hover:underline">{c.title}</p>
                    {c.summary && <p className="mt-1 line-clamp-2 text-[13.5px] text-ink-2">{c.summary}</p>}
                  </Link>
                </li>
              ))}
              {data.captures.length === 0 && <p className="text-[13.5px] text-muted">No linked captures.</p>}
            </ol>
          </section>
        </div>
        <aside className="space-y-8">
          <section>
            <p className="label">Decisions & memories</p>
            <ul className="mt-3 space-y-2">
              {data.memories.map((m) => (
                <li key={m.id} className="text-[13.5px]"><Badge tone={m.status === "confirmed" ? "ink" : "neutral"} className="mr-2">{m.kind}</Badge>{m.content}</li>
              ))}
              {data.memories.length === 0 && <p className="text-[13.5px] text-muted">None yet.</p>}
            </ul>
          </section>
          <form
            className="space-y-3 rounded-2xl border border-line bg-card p-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              setSaving(true);
              try {
                await api(`/api/entities/${entity.id}`, { method: "PATCH", json: { name: String(form.get("name")), email: String(form.get("email") || "") || null, notes: String(form.get("notes") || "") || null } });
                toast("Saved");
                void reload();
              } catch (err) {
                toast.error((err as Error).message);
              } finally {
                setSaving(false);
              }
            }}
          >
            <p className="label">Details</p>
            <Input name="name" defaultValue={entity.name} aria-label="Name" />
            {entity.kind === "person" && <Input name="email" type="email" defaultValue={entity.email ?? ""} placeholder="Email (used for follow-up drafts)" aria-label="Email" />}
            <Textarea name="notes" rows={3} defaultValue={entity.notes ?? ""} placeholder="Notes" aria-label="Notes" />
            <Button size="sm" loading={saving}>Save</Button>
          </form>
        </aside>
      </div>
    </div>
  );
}
