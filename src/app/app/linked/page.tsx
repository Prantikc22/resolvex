"use client";

import Image from "next/image";
import { useState } from "react";
import { Check, Copy, Send, Trash2, Webhook } from "lucide-react";
import { toast } from "sonner";
import { Badge, Button, Card, Dialog, Field, Input, PageHeader, Skeleton, Tabs } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { cn, relativeTime } from "@/lib/utils";

type Device = { id: string; name: string; platform: string; last_seen_at: string | null; created_at: string };
type Hook = { id: string; url: string; description: string | null; events: string[]; enabled: boolean; last_status: number | null; last_error: string | null; last_delivery_at: string | null; failures: number };
type Client = "claude-code" | "claude-desktop" | "cursor" | "vscode" | "other";

const CLIENTS: { value: Client; label: string; logo?: string }[] = [
  { value: "claude-code", label: "Claude Code", logo: "/logos/claude.svg" },
  { value: "claude-desktop", label: "Claude Desktop", logo: "/logos/claude.svg" },
  { value: "cursor", label: "Cursor", logo: "/logos/cursor.svg" },
  { value: "vscode", label: "VS Code" },
  { value: "other", label: "Any MCP app" },
];

function snippet(client: Client, endpoint: string, token: string) {
  const auth = `Bearer ${token}`;
  switch (client) {
    case "claude-code":
      return { where: "Run in your terminal", code: `claude mcp add --transport http resolvex ${endpoint} --header "Authorization: ${auth}"` };
    case "claude-desktop":
      return { where: "Settings → Developer → Edit config (claude_desktop_config.json)", code: JSON.stringify({ mcpServers: { resolvex: { command: "npx", args: ["-y", "mcp-remote", endpoint, "--header", `Authorization: ${auth}`] } } }, null, 2) };
    case "cursor":
      return { where: "~/.cursor/mcp.json", code: JSON.stringify({ mcpServers: { resolvex: { url: endpoint, headers: { Authorization: auth } } } }, null, 2) };
    case "vscode":
      return { where: ".vscode/mcp.json", code: JSON.stringify({ servers: { resolvex: { type: "http", url: endpoint, headers: { Authorization: auth } } } }, null, 2) };
    default:
      return { where: "Streamable HTTP endpoint and header", code: `URL: ${endpoint}\nHeader: Authorization: ${auth}` };
  }
}

function CopyBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      {label && <p className="label mb-1.5">{label}</p>}
      <div className="relative">
        <pre className="code overflow-x-auto rounded-xl bg-night p-4 pr-14 text-[12px] leading-relaxed text-paper">{code}</pre>
        <button
          onClick={async () => {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
          className="absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-lg bg-white/10 text-paper hover:bg-white/20"
          aria-label="Copy"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </button>
      </div>
    </div>
  );
}

export default function LinkedPage() {
  return (
    <div>
      <PageHeader eyebrow="Linked" title={<>Your memory, <span className="serif font-normal italic">in every tool you use.</span></>}>
        <p className="mt-2 max-w-2xl text-[15px] text-ink-2">Let Claude, Cursor and other AI apps search your meetings, notes and inbox loops. Send what ResolveX captures to Zapier, Make, n8n or your own server.</p>
      </PageHeader>
      <div className="space-y-10">
        <AiConnections />
        <Webhooks />
        <ApiAccess />
      </div>
    </div>
  );
}

function AiConnections() {
  const { data, reload } = useApi<{ devices: Device[] }>("/api/devices");
  const [client, setClient] = useState<Client>("claude-code");
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const endpoint = typeof window === "undefined" ? "https://www.getresolvex.com/api/mcp" : `${window.location.origin}/api/mcp`;
  const connections = (data?.devices ?? []).filter((d) => d.platform === "mcp");
  const create = async () => {
    setBusy(true);
    try {
      const res = await api<{ token: string }>("/api/devices/token", { method: "POST", json: { name: CLIENTS.find((c) => c.value === client)!.label } });
      setToken(res.token);
      void reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const s = token ? snippet(client, endpoint, token) : null;
  return (
    <section>
      <h2 className="text-[19px] font-semibold tracking-[-0.02em]">Connect your AI</h2>
      <p className="mt-1 max-w-2xl text-[14px] text-muted">Your AI can search your memory, list replies you owe, share your booking link and add tasks or reminders. It runs on your AI subscription, so it doesn&apos;t use your ResolveX AI allowance.</p>
      <Card className="mt-4 p-6">
        <div className="flex flex-wrap gap-2">
          {CLIENTS.map((c) => (
            <button key={c.value} onClick={() => setClient(c.value)} className={cn("inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[14px] transition-colors", client === c.value ? "border-ink bg-ink text-paper" : "border-line hover:border-ink")}>
              {c.logo && <Image src={c.logo} alt="" width={16} height={16} />}
              {c.label}
            </button>
          ))}
        </div>
        <div className="mt-5">
          {!token ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button variant="signal" loading={busy} onClick={create}>Create a connection key</Button>
              <p className="text-[13px] text-muted">You&apos;ll get a ready-to-paste setup for {CLIENTS.find((c) => c.value === client)!.label}.</p>
            </div>
          ) : (
            s && (
              <div className="space-y-3">
                <p className="text-[13px] text-amber">Copy this now: the key is shown only once. You can switch tabs above for other apps.</p>
                <CopyBlock label={s.where} code={s.code} />
                <p className="text-[13px] text-muted">Then ask your AI: “What did I promise in this week&apos;s meetings?” or “Who am I late replying to?”</p>
              </div>
            )
          )}
        </div>
      </Card>
      {connections.length > 0 && (
        <Card className="mt-3 divide-y divide-line-2">
          {connections.map((d) => (
            <div key={d.id} className="flex items-center gap-3 px-5 py-3.5">
              <div className="flex-1">
                <p className="text-[14.5px] font-medium">{d.name}</p>
                <p className="text-[12.5px] text-muted">{d.last_seen_at ? `Used ${relativeTime(d.last_seen_at)}` : `Created ${relativeTime(d.created_at)} · not used yet`}</p>
              </div>
              <Button size="sm" variant="ghost" onClick={async () => { await api(`/api/devices/${d.id}`, { method: "DELETE" }); toast("Key revoked"); void reload(); }}>Revoke</Button>
            </div>
          ))}
        </Card>
      )}
    </section>
  );
}

const GUIDES = [
  { name: "Zapier", logo: "/logos/zapier.svg", steps: "New Zap → trigger “Webhooks by Zapier” → “Catch Hook”. Paste its URL here, then click Send test." },
  { name: "Make", logo: "/logos/make.svg", steps: "New scenario → “Webhooks” → “Custom webhook”. Paste its address here, then click Send test so Make learns the fields." },
  { name: "n8n", logo: "/logos/n8n.svg", steps: "Add a “Webhook” node set to POST. Use its production URL here. Check the signature with your secret if you like." },
];

function Webhooks() {
  const { data, reload, loading } = useApi<{ webhooks: Hook[]; events: Record<string, string> }>("/api/linked/webhooks");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ url: "", description: "", events: ["task.created", "meeting.summarized"] as string[] });
  const [secret, setSecret] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const events = data?.events ?? {};

  const create = async () => {
    setBusy(true);
    try {
      const res = await api<{ secret: string }>("/api/linked/webhooks", { method: "POST", json: { ...form, description: form.description || undefined } });
      setSecret(res.secret);
      void reload();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const test = async (h: Hook) => {
    const res = await api<{ ok: boolean; status: number; error: string | null }>(`/api/linked/webhooks/${h.id}`, { method: "POST", json: { op: "test" } });
    if (res.ok) toast.success(`Delivered (HTTP ${res.status})`);
    else toast.error(`Not delivered: ${res.error}`);
    void reload();
  };

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-semibold tracking-[-0.02em]">Automations</h2>
          <p className="mt-1 max-w-2xl text-[14px] text-muted">When something happens in ResolveX, we send it to your URL, signed so you know it&apos;s really us. Works with Zapier, Make, n8n or your own code.</p>
        </div>
        <Button onClick={() => { setSecret(null); setOpen(true); }}><Webhook className="size-4" /> Add a webhook</Button>
      </div>

      {loading ? (
        <Skeleton className="mt-4 h-24" />
      ) : data?.webhooks.length ? (
        <Card className="mt-4 divide-y divide-line-2">
          {data.webhooks.map((h) => (
            <div key={h.id} className="flex flex-col gap-3 px-5 py-4 md:flex-row md:items-center">
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[14.5px] font-medium">
                  <span className="truncate">{h.description || new URL(h.url).hostname}</span>
                  {!h.enabled ? <Badge>Off</Badge> : h.last_error ? <Badge tone="brick">Failing</Badge> : h.last_status ? <Badge tone="moss">Working</Badge> : null}
                </p>
                <p className="truncate text-[12.5px] text-muted">{h.url}</p>
                <p className="mt-1 text-[12.5px] text-muted">{h.events.join(" · ")}{h.last_delivery_at ? ` · last sent ${relativeTime(h.last_delivery_at)}` : ""}</p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <Button size="sm" variant="secondary" onClick={() => test(h)}><Send className="size-3.5" /> Send test</Button>
                <Button size="sm" variant="ghost" onClick={async () => { await api(`/api/linked/webhooks/${h.id}`, { method: "POST", json: { op: "toggle", enabled: !h.enabled } }); void reload(); }}>{h.enabled ? "Turn off" : "Turn on"}</Button>
                <button aria-label="Delete webhook" className="grid size-8 place-items-center rounded-full text-muted hover:bg-brick-wash hover:text-brick" onClick={async () => { if (!confirm("Delete this webhook?")) return; await api(`/api/linked/webhooks/${h.id}`, { method: "DELETE" }); void reload(); }}><Trash2 className="size-4" /></button>
              </div>
            </div>
          ))}
        </Card>
      ) : null}

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {GUIDES.map((g) => (
          <Card key={g.name} className="p-5">
            <p className="flex items-center gap-2 text-[15px] font-medium"><Image src={g.logo} alt="" width={20} height={20} /> {g.name}</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{g.steps}</p>
          </Card>
        ))}
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} title={secret ? "Webhook added" : "Add a webhook"}>
        {secret ? (
          <div className="space-y-4">
            <p className="text-[14px] text-ink-2">Every request carries an <code className="code">X-ResolveX-Signature</code> header: <code className="code">t=timestamp,v1=HMAC-SHA256(secret, &quot;timestamp.body&quot;)</code>. Keep this secret to check it. It&apos;s shown only once.</p>
            <CopyBlock code={secret} />
            <Button className="w-full" onClick={() => setOpen(false)}>Done</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Field label="Webhook URL" hint="From Zapier, Make, n8n or your server. Must be https://">
              <Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://hooks.zapier.com/hooks/catch/…" />
            </Field>
            <Field label="Name" hint="Optional">
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tasks to Notion" />
            </Field>
            <Field label="Send when">
              <div className="space-y-2">
                {Object.entries(events).map(([key, label]) => (
                  <label key={key} className="flex items-start gap-2.5 text-[14px]">
                    <input type="checkbox" className="mt-1" checked={form.events.includes(key)} onChange={(e) => setForm({ ...form, events: e.target.checked ? [...form.events, key] : form.events.filter((x) => x !== key) })} />
                    <span>{label} <span className="code text-[12px] text-muted">{key}</span></span>
                  </label>
                ))}
              </div>
            </Field>
            <Button variant="signal" className="w-full" loading={busy} disabled={!form.url || !form.events.length} onClick={create}>Add webhook</Button>
          </div>
        )}
      </Dialog>
    </section>
  );
}

function ApiAccess() {
  const [tab, setTab] = useState<"task" | "reminder">("task");
  const origin = typeof window === "undefined" ? "https://www.getresolvex.com" : window.location.origin;
  const code =
    tab === "task"
      ? `curl -X POST ${origin}/api/tasks \\\n  -H "Authorization: Bearer rxd_YOUR_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"title":"Send Dana the pricing deck Friday","parseDates":true}'`
      : `curl -X POST ${origin}/api/reminders \\\n  -H "Authorization: Bearer rxd_YOUR_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"title":"Call Dana","when":"tomorrow 9am"}'`;
  return (
    <section>
      <h2 className="text-[19px] font-semibold tracking-[-0.02em]">Send things into ResolveX</h2>
      <p className="mt-1 max-w-2xl text-[14px] text-muted">Use a connection key from above with any “HTTP request” step in Zapier, Make or n8n.</p>
      <Card className="mt-4 p-5">
        <Tabs value={tab} onChange={setTab} items={[{ value: "task", label: "Add a task" }, { value: "reminder", label: "Add a reminder" }]} />
        <div className="mt-4"><CopyBlock code={code} /></div>
      </Card>
    </section>
  );
}
