"use client";

import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Badge, Button, Dialog, ErrorNote, Skeleton } from "@/components/ui";
import { useRouter } from "next/navigation";
import { formatWhen } from "@/components/app/bits";
import { api, useApi } from "@/lib/client/api";
import type { CatalogApp } from "@/lib/integrations/catalog";

type App = CatalogApp & { connection: { status: string; updated_at: string } | null };

function IntegrationsInner() {
  const params = useSearchParams();
  const { data, error, loading, reload } = useApi<{ configured: boolean; syncError: string | null; apps: App[] }>("/api/integrations");
  const [busy, setBusy] = useState<string | null>(null);
  const [importing, setImporting] = useState<"zoom" | "googlemeet" | null>(null);

  useEffect(() => {
    const connected = params.get("connected");
    const failed = params.get("failed");
    if (connected) toast.success(`Connected ${connected}. You can disconnect any time.`);
    if (failed) toast.error(`Couldn't connect ${failed}. Please try again.`);
  }, [params]);

  const connect = async (slug: string) => {
    setBusy(slug);
    try {
      const { redirectUrl } = await api<{ redirectUrl: string }>(`/api/integrations/${slug}`, { method: "POST" });
      window.location.assign(redirectUrl);
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(null);
    }
  };

  const disconnect = async (slug: string, name: string) => {
    if (!confirm(`Disconnect ${name}? ResolveX will lose access immediately.`)) return;
    setBusy(slug);
    try {
      await api(`/api/integrations/${slug}`, { method: "DELETE" });
      toast(`${name} disconnected`);
      void reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const groups = ["available", "soon"] as const;

  return (
    <div>
      <h1 className="text-[30px] font-semibold tracking-[-0.035em] md:text-[36px]">Integrations</h1>
      <p className="mt-1 max-w-2xl text-[14.5px] text-muted">Connect your own accounts so approved actions can run there. Sign-in happens on each provider&apos;s own page; tokens are held by our integration partner Composio, never in ResolveX.</p>
      {error && <div className="mt-4"><ErrorNote message={error.message} onRetry={reload} /></div>}
      {data?.syncError && <p className="mt-4 text-[13px] text-amber">{data.syncError}</p>}
      {data && !data.configured && <div className="mt-4"><ErrorNote message="Integrations aren't configured on this server yet." /></div>}

      {groups.map((group) => {
        const apps = (data?.apps ?? []).filter((a) => (group === "available" ? a.status === "available" : a.status !== "available"));
        return (
          <section key={group} className="mt-8">
            <p className="label">{group === "available" ? "Available" : "Planned"}</p>
            <div className="mt-3 grid gap-3 [&>*]:min-w-0 md:grid-cols-2">
              {loading && !data && [0, 1].map((i) => <Skeleton key={i} className="h-36" />)}
              {apps.map((app) => {
                const active = app.connection?.status === "active";
                const pending = app.connection?.status === "pending";
                return (
                  <div key={app.slug} className="flex flex-col rounded-2xl border border-line bg-card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Image src={app.logo} alt="" width={32} height={32} className={group === "soon" ? "opacity-60 grayscale" : ""} />
                        <div>
                          <p className="text-[15px] font-medium">{app.name}</p>
                          <p className="text-[12px] text-muted">{app.category}</p>
                        </div>
                      </div>
                      {active && <Badge tone="moss"><Check className="size-3" /> Connected</Badge>}
                      {pending && <Badge tone="amber">Waiting for sign-in</Badge>}
                      {app.connection?.status === "error" && <Badge tone="brick">Reconnect needed</Badge>}
                      {group === "soon" && <Badge>Planned</Badge>}
                    </div>
                    {app.actions.length > 0 && (
                      <ul className="mt-4 space-y-1 text-[13.5px] text-ink-2">
                        {app.actions.map((a) => <li key={a}>· {a}</li>)}
                      </ul>
                    )}
                    <p className="mt-3 flex items-start gap-1.5 text-[12px] text-muted"><ShieldCheck className="mt-0.5 size-3.5 shrink-0" /> {app.scopes}</p>
                    {group === "available" && (
                      <div className="mt-5">
                        {active ? (
                          <div className="flex flex-wrap gap-2">
                            {(app.slug === "zoom" || app.slug === "googlemeet") && <Button size="sm" onClick={() => setImporting(app.slug as "zoom" | "googlemeet")}>Import meetings</Button>}
                            <Button size="sm" variant="secondary" loading={busy === app.slug} onClick={() => disconnect(app.slug, app.name)}>Disconnect</Button>
                          </div>
                        ) : (
                          <Button size="sm" loading={busy === app.slug} disabled={!data?.configured} onClick={() => connect(app.slug)}>{pending || app.connection?.status === "error" ? "Reconnect" : "Connect"}</Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      <ImportMeetings provider={importing} onClose={() => setImporting(null)} />
    </div>
  );
}

type RemoteMeeting = { provider: string; id: string; title: string; startedAt: string | null; durationMinutes: number | null; hasTranscript: boolean; imported: boolean };

function ImportMeetings({ provider, onClose }: { provider: "zoom" | "googlemeet" | null; onClose: () => void }) {
  const router = useRouter();
  const { data, error, loading } = useApi<{ meetings: RemoteMeeting[] }>(provider ? `/api/integrations/meetings?provider=${provider}` : null, [provider]);
  const [busy, setBusy] = useState<string | null>(null);
  return (
    <Dialog open={Boolean(provider)} onClose={onClose} title={provider === "zoom" ? "Import from Zoom" : "Import from Google Meet"} wide>
      <p className="mb-4 text-[13.5px] text-muted">Only calls that already have a cloud transcript can be imported. For any other call, record it with ResolveX — no bot joins.</p>
      {loading && <Skeleton className="h-32" />}
      {error && <ErrorNote message={error.message} />}
      <ul className="divide-y divide-line-2">
        {data?.meetings.length === 0 && <li className="py-4 text-[14px] text-muted">No recent meetings found in the last 30 days.</li>}
        {data?.meetings.map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-[14.5px] font-medium">{m.title}</p>
              <p className="text-[12.5px] text-muted">{m.startedAt ? formatWhen(m.startedAt) : "—"}{m.durationMinutes ? ` · ${m.durationMinutes} min` : ""}{!m.hasTranscript ? " · no transcript" : ""}</p>
            </div>
            {m.imported ? (
              <Badge tone="moss">Imported</Badge>
            ) : (
              <Button
                size="sm"
                disabled={!m.hasTranscript}
                loading={busy === m.id}
                onClick={async () => {
                  setBusy(m.id);
                  try {
                    const { captureId } = await api<{ captureId: string }>("/api/integrations/meetings/import", { method: "POST", json: { provider, id: m.id, title: m.title, startedAt: m.startedAt } });
                    router.push(`/app/memory/${captureId}`);
                  } catch (err) {
                    toast.error((err as Error).message);
                    setBusy(null);
                  }
                }}
              >
                Import
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

export default function IntegrationsPage() {
  return (
    <Suspense>
      <IntegrationsInner />
    </Suspense>
  );
}
