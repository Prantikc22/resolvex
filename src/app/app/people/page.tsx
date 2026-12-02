"use client";

import Link from "next/link";
import { useState } from "react";
import { Users } from "lucide-react";
import { Empty, ErrorNote, Input, Skeleton, Tabs } from "@/components/ui";
import { useApi } from "@/lib/client/api";
import { initials, relativeTime } from "@/lib/utils";

type Entity = { id: string; kind: string; name: string; email: string | null; notes: string | null; updated_at: string; mentions: number };

export default function PeoplePage() {
  const [kind, setKind] = useState<"person" | "project" | "organization">("person");
  const [filter, setFilter] = useState("");
  const { data, error, loading, reload } = useApi<{ entities: Entity[] }>(`/api/entities?kind=${kind}`);
  const items = (data?.entities ?? []).filter((e) => e.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div>
      <h1 className="text-[30px] font-semibold tracking-[-0.035em] md:text-[36px]">People & projects</h1>
      <p className="mt-1 text-[14.5px] text-muted">Built automatically from what you capture. Open one to see every meeting, decision and commitment involving it.</p>
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <Tabs
          value={kind}
          onChange={setKind}
          items={[
            { value: "person", label: "People" },
            { value: "project", label: "Projects" },
          ]}
        />
        <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter…" className="h-9 md:w-64" />
      </div>
      {error && <div className="mt-4"><ErrorNote message={error.message} onRetry={reload} /></div>}
      <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {loading && !data && [0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}
        {items.map((e) => (
          <Link key={e.id} href={`/app/people/${e.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-ink">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-medium text-paper">{initials(e.name)}</span>
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-medium">{e.name}</span>
              <span className="block truncate text-[12.5px] text-muted">
                {e.mentions} capture{e.mentions === 1 ? "" : "s"} · {relativeTime(e.updated_at)}
              </span>
            </span>
          </Link>
        ))}
      </div>
      {data && items.length === 0 && (
        <div className="mt-4">
          <Empty icon={<Users className="size-6" />} title={kind === "person" ? "No people yet" : "No projects yet"} body="Record a meeting or import notes — names and projects mentioned are linked here, with the source." />
        </div>
      )}
    </div>
  );
}
