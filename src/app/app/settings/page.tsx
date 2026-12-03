"use client";

import { useEffect, useState } from "react";
import { Download, Laptop, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useMe } from "@/components/app/AppShell";
import { Badge, Button, Card, Dialog, Field, Input, Tabs, Toggle } from "@/components/ui";
import { api, useApi } from "@/lib/client/api";
import { localCapabilityCached } from "@/lib/client/local-asr";
import { disablePush, enablePush, pushEnabled, pushSupported } from "@/lib/client/push";
import { useClientValue } from "@/lib/client/use-client-value";
import { cn, relativeTime } from "@/lib/utils";
import { PrivacySettingsButton } from "@/components/privacy/PrivacyPreferences";

type Tab = "general" | "dictation" | "privacy" | "devices" | "account";

export default function SettingsPage() {
  const { me, reload } = useMe();
  const [tab, setTab] = useState<Tab>("general");
  const prefs = (me?.preferences ?? {}) as Record<string, unknown>;

  const save = async (body: Record<string, unknown>, message = "Saved") => {
    try {
      await api("/api/me", { method: "PATCH", json: body });
      await reload();
      toast(message);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };
  const setPref = (key: string, value: unknown) => save({ preferences: { [key]: value } });

  return (
    <div>
      <h1 className="text-[30px] font-semibold tracking-[-0.035em] md:text-[36px]">Settings</h1>
      <div className="mt-6">
        <Tabs<Tab>
          value={tab}
          onChange={setTab}
          items={[
            { value: "general", label: "General" },
            { value: "dictation", label: "Dictation" },
            { value: "privacy", label: "Privacy & data" },
            { value: "devices", label: "Devices" },
            { value: "account", label: "Account" },
          ]}
        />
      </div>

      {tab === "general" && me && (
        <Card className="mt-6 max-w-2xl space-y-5 p-6">
          <Field label="Your name">
            <Input defaultValue={me.user.name ?? ""} onBlur={(e) => e.target.value.trim() && e.target.value !== me.user.name && save({ fullName: e.target.value.trim() })} />
          </Field>
          <Field label="Time zone" hint="Used for reminders, due dates and “today”.">
            <div className="flex gap-2">
              <select defaultValue={me.user.timezone} onChange={(e) => save({ timezone: e.target.value })} className="h-11 flex-1 rounded-xl border border-line bg-card px-3 text-[15px]">
                {Intl.supportedValuesOf("timeZone").map((z) => <option key={z}>{z}</option>)}
              </select>
              <Button variant="secondary" onClick={() => save({ timezone: Intl.DateTimeFormat().resolvedOptions().timeZone })}>Use this device&apos;s</Button>
            </div>
          </Field>
          <div className="border-t border-line-2 pt-2">
            <ReminderNotifications />
          </div>
        </Card>
      )}

      {tab === "dictation" && <DictationSettings prefs={prefs} setPref={setPref} />}
      {tab === "privacy" && <PrivacySettings prefs={prefs} setPref={setPref} />}
      {tab === "devices" && <Devices />}
      {tab === "account" && <Account />}
    </div>
  );
}

function ReminderNotifications() {
  const [state, setState] = useState<"loading" | "on" | "off" | "unsupported">("loading");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let live = true;
    void (async () => {
      const on = pushSupported() ? await pushEnabled() : null;
      if (live) setState(on === null ? "unsupported" : on ? "on" : "off");
    })();
    return () => {
      live = false;
    };
  }, []);
  if (state === "unsupported")
    return <p className="py-4 text-[13.5px] text-muted">This browser can&apos;t show reminder notifications. Use the ResolveX iPhone, Android or Mac app — missed reminders are emailed.</p>;
  return (
    <Toggle
      checked={state === "on"}
      onChange={async (next) => {
        if (busy || state === "loading") return;
        setBusy(true);
        try {
          if (!next) {
            await disablePush();
            setState("off");
            toast("Reminder notifications off on this device");
            return;
          }
          const result = await enablePush();
          if (result === "enabled") {
            setState("on");
            toast("Reminder notifications on — a test notification is on its way");
          } else if (result === "denied") toast("Notifications are blocked. Allow them for ResolveX in your browser or phone settings.");
          else if (result === "unavailable") toast("Notifications aren't available right now. Try again later.");
          else setState("unsupported");
        } catch (err) {
          toast.error((err as Error).message || "Couldn't turn on notifications.");
        } finally {
          setBusy(false);
        }
      }}
      label="Reminder notifications on this device"
      description="Get a notification when a reminder is due, even when ResolveX is closed. Missed reminders are emailed."
    />
  );
}

function DictationSettings({ prefs, setPref }: { prefs: Record<string, unknown>; setPref: (k: string, v: unknown) => void }) {
  const cap = useClientValue(localCapabilityCached, null);
  const engine = (prefs.transcription_engine as string) ?? "auto";
  const mode = (prefs.writing_mode as string) ?? "natural";
  return (
    <div className="mt-6 grid max-w-4xl gap-6 lg:grid-cols-2">
      <Card className="p-6">
        <p className="text-[15px] font-medium">Speech recognition</p>
        <div className="mt-4 space-y-2">
          {[
            ["auto", "Automatic", "Cloud for speed; on-device when the cloud is unavailable."],
            ["cloud", "Cloud", "Fastest on every machine. Uses your monthly cloud minutes."],
            ["local", "On this device", cap?.supported ? `Private and free. ${cap.reason}` : cap?.reason ?? ""],
          ].map(([value, label, note]) => (
            <button key={value} onClick={() => setPref("transcription_engine", value)} disabled={value === "local" && !cap?.supported} className={cn("w-full rounded-xl border p-3 text-left disabled:opacity-50", engine === value ? "border-ink bg-paper" : "border-line")}>
              <span className="text-[14px] font-medium">{label}</span>
              <span className="mt-0.5 block text-[12.5px] text-muted">{note}</span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-[12px] text-muted">The Mac app has its own on-device engine that runs natively and is faster than the browser&apos;s.</p>
      </Card>
      <Card className="p-6">
        <p className="text-[15px] font-medium">Default writing style</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {["natural", "polished", "concise", "professional"].map((m) => (
            <button key={m} onClick={() => setPref("writing_mode", m)} className={cn("rounded-xl border px-3 py-2.5 text-[14px] capitalize", mode === m ? "border-ink bg-ink text-paper" : "border-line")}>
              {m}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[12px] text-muted">Natural is cleaned up on your device at no cost. Other styles use one cloud call per dictation.</p>
        <div className="mt-4 border-t border-line-2">
          <Toggle checked={prefs.remove_fillers !== false} onChange={(v) => setPref("remove_fillers", v)} label="Remove filler words" description="um, uh, “you know” — on device." />
        </div>
      </Card>
      <div className="lg:col-span-2">
        <Vocabulary />
      </div>
    </div>
  );
}

function Vocabulary() {
  const { data, reload } = useApi<{ vocabulary: { id: string; term: string; sounds_like: string[] }[] }>("/api/vocabulary");
  const [term, setTerm] = useState("");
  const [sounds, setSounds] = useState("");
  return (
    <Card className="p-6">
      <p className="text-[15px] font-medium">Personal vocabulary</p>
      <p className="mt-1 text-[13px] text-muted">Names, products and jargon ResolveX should always spell your way. Add what it mishears to fix it automatically.</p>
      <form
        className="mt-4 flex flex-col gap-2 md:flex-row"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!term.trim()) return;
          try {
            await api("/api/vocabulary", { method: "POST", json: { term, soundsLike: sounds.split(",").map((s) => s.trim()).filter(Boolean) } });
            setTerm("");
            setSounds("");
            void reload();
          } catch (err) {
            toast.error((err as Error).message);
          }
        }}
      >
        <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Correct spelling — e.g. Supabase" />
        <Input value={sounds} onChange={(e) => setSounds(e.target.value)} placeholder="Often heard as — e.g. super base, soup a base" />
        <Button><Plus className="size-4" /> Add</Button>
      </form>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {data?.vocabulary.map((v) => (
          <span key={v.id} className="inline-flex items-center gap-1.5 rounded-full border border-line py-1 pr-1 pl-3 text-[13px]">
            {v.term}
            {v.sounds_like.length > 0 && <span className="text-[11.5px] text-muted">← {v.sounds_like.join(", ")}</span>}
            <button onClick={async () => { await api(`/api/vocabulary?id=${v.id}`, { method: "DELETE" }); void reload(); }} className="grid size-5 place-items-center rounded-full hover:bg-paper-2" aria-label={`Remove ${v.term}`}>
              <X className="size-3" />
            </button>
          </span>
        ))}
        {data?.vocabulary.length === 0 && <span className="text-[13px] text-muted">No entries yet.</span>}
      </div>
    </Card>
  );
}

function PrivacySettings({ prefs, setPref }: { prefs: Record<string, unknown>; setPref: (k: string, v: unknown) => void }) {
  const retain = Number(prefs.retain_audio_days ?? 0);
  return (
    <div className="mt-6 max-w-2xl space-y-6">
      <Card className="divide-y divide-line-2 px-6">
        <Toggle checked={prefs.save_dictation_history !== false} onChange={(v) => setPref("save_dictation_history", v)} label="Keep dictation history" description="Stores the text you dictate (not audio) so you can find it again. Never used in memory answers." />
        <div className="py-4">
          <p className="text-[15px] font-medium">Memory suggestions</p>
          <p className="mt-0.5 text-[13.5px] text-muted">What happens with decisions, commitments and tasks ResolveX infers from your captures.</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              ["ask", "Ask me", "Saved as suggestions to review"],
              ["always", "Save", "Saved as confirmed"],
              ["never", "Don't infer", "Only summaries & people"],
            ].map(([v, l, d]) => (
              <button key={v} onClick={() => setPref("memory_suggestions", v)} className={cn("rounded-xl border p-3 text-left", (prefs.memory_suggestions ?? "ask") === v ? "border-ink bg-paper" : "border-line")}>
                <span className="text-[13.5px] font-medium">{l}</span>
                <span className="mt-0.5 block text-[11.5px] text-muted">{d}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="py-4">
          <p className="text-[15px] font-medium">Keep meeting audio</p>
          <p className="mt-0.5 text-[13.5px] text-muted">Transcripts are always kept until you delete them. Audio is deleted right after transcription unless you choose to keep it.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[0, 7, 30, 90].map((d) => (
              <button key={d} onClick={() => setPref("retain_audio_days", d)} className={cn("rounded-full border px-3 py-1.5 text-[13px]", retain === d ? "border-ink bg-ink text-paper" : "border-line")}>
                {d === 0 ? "Don't keep" : `${d} days`}
              </button>
            ))}
          </div>
        </div>
      </Card>
      <Card className="p-6">
        <p className="text-[15px] font-medium">Where your data is processed</p>
        <ul className="mt-3 space-y-2 text-[13.5px] text-ink-2">
          <li>· <strong>On your device:</strong> dictation clean-up, vocabulary, Smart Paste structure, date parsing, and speech recognition if you choose it.</li>
          <li>· <strong>ResolveX cloud (Supabase, encrypted at rest):</strong> your captures, transcripts, memories, tasks — isolated to your workspace.</li>
          <li>· <strong>AI providers via OpenRouter:</strong> audio or text you send for transcription, rewriting, summaries and answers. Requests are made without your name or email.</li>
          <li>· <strong>Composio:</strong> holds connection tokens for apps you connect and runs approved actions.</li>
        </ul>
      </Card>
      <Card className="flex flex-col justify-between gap-4 p-6 md:flex-row md:items-center">
        <div>
          <p className="text-[15px] font-medium">Browser privacy</p>
          <p className="text-[13.5px] text-muted">Manage analytics cookies and optional product analytics in this browser.</p>
        </div>
        <PrivacySettingsButton className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-line px-4 text-[14px] hover:border-ink" />
      </Card>
      <Card className="flex flex-col justify-between gap-4 p-6 md:flex-row md:items-center">
        <div>
          <p className="text-[15px] font-medium">Export everything</p>
          <p className="text-[13.5px] text-muted">Captures, transcripts, memories, tasks, actions and conversations as JSON.</p>
        </div>
        <a href="/api/data/export" className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-card px-4 text-[14px] hover:border-ink">
          <Download className="size-4" /> Export
        </a>
      </Card>
    </div>
  );
}

function Devices() {
  const { data, reload } = useApi<{ devices: { id: string; name: string; platform: string; last_seen_at: string | null; created_at: string }[] }>("/api/devices");
  const [tokenName, setTokenName] = useState("Claude Code");
  const [token, setToken] = useState<string | null>(null);
  const endpoint = typeof window === "undefined" ? "https://www.getresolvex.com/api/mcp" : `${window.location.origin}/api/mcp`;
  const snippets = token
    ? [
        ["Claude Code", `claude mcp add --transport http resolvex ${endpoint} --header "Authorization: Bearer ${token}"`],
        ["Cursor / VS Code (mcp.json)", JSON.stringify({ mcpServers: { resolvex: { url: endpoint, headers: { Authorization: `Bearer ${token}` } } } }, null, 2)],
        ["Claude Desktop (claude_desktop_config.json)", JSON.stringify({ mcpServers: { resolvex: { command: "npx", args: ["-y", "mcp-remote", endpoint, "--header", `Authorization: Bearer ${token}`] } } }, null, 2)],
      ]
    : [];
  return (
    <div className="mt-6 max-w-2xl space-y-6">
      <Card className="p-6">
        <p className="text-[15px] font-medium">Connect your AI (MCP)</p>
        <p className="mt-1 text-[13.5px] text-muted">Give Claude, Cursor or any MCP-compatible assistant read access to your ResolveX memory and the ability to add tasks and reminders. It runs on your AI subscription; ResolveX only serves the search.</p>
        {!token ? (
          <form
            className="mt-4 flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const res = await api<{ token: string }>("/api/devices/token", { method: "POST", json: { name: tokenName } });
                setToken(res.token);
                void reload();
              } catch (err) {
                toast.error((err as Error).message);
              }
            }}
          >
            <Input value={tokenName} onChange={(e) => setTokenName(e.target.value)} placeholder="Name, e.g. Claude Code" />
            <Button>Create token</Button>
          </form>
        ) : (
          <div className="mt-4 space-y-3">
            <p className="text-[13px] text-amber">Copy this now — it won&apos;t be shown again. Revoke it below any time.</p>
            {snippets.map(([label, code]) => (
              <div key={label}>
                <p className="label mb-1">{label}</p>
                <pre className="code overflow-x-auto rounded-xl bg-night p-3 text-[11.5px] leading-relaxed text-paper">{code}</pre>
                <button className="mt-1 text-[12px] text-muted underline" onClick={async () => { await navigator.clipboard.writeText(code); toast("Copied"); }}>Copy</button>
              </div>
            ))}
          </div>
        )}
      </Card>
    <div>
      <Card className="divide-y divide-line-2">
        {data?.devices.length === 0 && <p className="p-6 text-[14px] text-muted">No desktop apps signed in. Install the Mac app and choose “Sign in” — you&apos;ll approve it here.</p>}
        {data?.devices.map((d) => (
          <div key={d.id} className="flex items-center gap-4 px-6 py-4">
            <Laptop className="size-5 text-muted" />
            <div className="flex-1">
              <p className="text-[14.5px] font-medium">{d.name}</p>
              <p className="text-[12.5px] text-muted">{d.platform === "mcp" ? "AI connection (MCP)" : d.platform} · {d.last_seen_at ? `active ${relativeTime(d.last_seen_at)}` : `added ${relativeTime(d.created_at)}`}</p>
            </div>
            <Button size="sm" variant="ghost" onClick={async () => { await api(`/api/devices/${d.id}`, { method: "DELETE" }); toast("Signed out of that device"); void reload(); }}>
              Sign out
            </Button>
          </div>
        ))}
      </Card>
    </div>
    </div>
  );
}

function Account() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const { me } = useMe();
  const [workspaceName, setWorkspaceName] = useState("");
  return (
    <div className="mt-6 max-w-2xl space-y-6">
      <Card className="p-6">
        <p className="text-[15px] font-medium">Workspaces</p>
        <ul className="mt-3 space-y-1.5">
          {me?.workspaces.map((w) => (
            <li key={w.id} className="flex items-center justify-between text-[14px]">
              <span>{w.name} <Badge className="ml-1">{w.kind}</Badge> {w.id === me.workspace.id && <Badge tone="ink">current</Badge>}</span>
              {w.id !== me.workspace.id && (
                <Button size="sm" variant="ghost" onClick={async () => { await api("/api/me", { method: "PATCH", json: { defaultWorkspaceId: w.id } }); window.location.reload(); }}>Switch</Button>
              )}
            </li>
          ))}
        </ul>
        <form className="mt-4 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!workspaceName.trim()) return; await api("/api/workspaces", { method: "POST", json: { name: workspaceName } }); setWorkspaceName(""); toast("Workspace created"); window.location.reload(); }}>
          <Input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} placeholder="New team workspace name" />
          <Button variant="secondary">Create</Button>
        </form>
        <p className="mt-2 text-[12px] text-muted">Each workspace keeps its own memory, tasks, integrations and plan.</p>
      </Card>
      <Card className="border-brick-wash p-6">
        <p className="text-[15px] font-medium text-brick">Delete account</p>
        <p className="mt-1 text-[13.5px] text-muted">Cancels any subscription, disconnects integrations, and permanently deletes your personal workspace with all recordings, transcripts, memories and tasks.</p>
        <Button variant="danger" className="mt-4" onClick={() => { setConfirm(""); setOpen(true); }}><Trash2 className="size-4" /> Delete my account</Button>
      </Card>
      <Dialog open={open} onClose={() => setOpen(false)} title="Delete your account?">
        <p className="text-[14px] text-ink-2">This can&apos;t be undone. Consider exporting your data first (Privacy & data → Export). Type <strong>DELETE</strong> to confirm.</p>
        <Input className="mt-4" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="DELETE" />
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          <Button
            variant="danger"
            disabled={confirm !== "DELETE"}
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await api("/api/account", { method: "DELETE", json: { confirm: "DELETE" } });
                // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload clears all signed-in state
                window.location.assign("/?deleted=1");
              } catch (err) {
                toast.error((err as Error).message);
                setBusy(false);
              }
            }}
          >
            Delete permanently
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
