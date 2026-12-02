"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Copy, Download, Mic, Square, Undo2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useMe } from "@/components/app/AppShell";
import { Waveform } from "@/components/marketing/demos/Waveform";
import { Button, Card, Input, Textarea } from "@/components/ui";
import { api, ApiError, useApi } from "@/lib/client/api";
import { describeRecorderError, Recorder, type RecorderError } from "@/lib/client/recorder";
import { encodeWav } from "@/lib/client/wav";
import { localCapabilityCached, transcribeLocal } from "@/lib/client/local-asr";
import { useClientValue } from "@/lib/client/use-client-value";
import { applyLocalTransform, detectKind, suggestTransforms, transforms, type TransformId } from "@/lib/text/smart-paste";
import { cn, relativeTime } from "@/lib/utils";

const MODES = [
  { id: "natural", label: "Natural", note: "on device" },
  { id: "polished", label: "Polished", note: "cloud" },
  { id: "concise", label: "Concise", note: "cloud" },
  { id: "professional", label: "Professional", note: "cloud" },
] as const;

const APPS = [
  { name: "Gmail", logo: "/logos/gmail.svg" },
  { name: "Slack", logo: "/logos/slack.svg" },
  { name: "Notion", logo: "/logos/notion.svg" },
  { name: "Google Docs", logo: "/logos/googledocs.svg" },
  { name: "Google Sheets", logo: "/logos/googlesheets.svg" },
];

export default function DictatePage() {
  const { me } = useMe();
  const [modeChoice, setMode] = useState<string | null>(null);
  const mode = modeChoice ?? (me?.preferences?.writing_mode as string | undefined) ?? "natural";
  const [text, setText] = useState("");
  const [previous, setPrevious] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "listening" | "working">("idle");
  const [level, setLevel] = useState(0);
  const recorder = useRef<Recorder | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const engine = (me?.preferences?.transcription_engine as string) ?? "auto";
  const localSupported = useClientValue(() => localCapabilityCached().supported, false);
  const useLocal = engine === "local" && localSupported;
  const history = useApi<{ captures: { id: string; title: string; occurred_at: string; source_app: string | null }[] }>("/api/captures?kind=dictation&limit=8");

  const begin = useCallback(async () => {
    if (state !== "idle") return;
    try {
      const rec = new Recorder();
      rec.onLevel = setLevel;
      await rec.start();
      recorder.current = rec;
      setState("listening");
    } catch (err) {
      toast.error(describeRecorderError((err as { code?: RecorderError }).code ?? "unknown"));
    }
  }, [state]);

  const finish = useCallback(async () => {
    const rec = recorder.current;
    if (!rec || state !== "listening") return;
    recorder.current = null;
    setState("working");
    const { samples } = await rec.stop();
    if (samples.length < 16_000 * 0.4) {
      setState("idle");
      return;
    }
    const el = area.current;
    const selection = el && el.selectionStart !== el.selectionEnd ? text.slice(el.selectionStart, el.selectionEnd) : "";
    try {
      const form = new FormData();
      form.set("mode", mode);
      form.set("clientId", crypto.randomUUID());
      form.set("app", "ResolveX web");
      if (selection) form.set("selection", selection);
      if (useLocal) form.set("text", await transcribeLocal(samples));
      else form.set("audio", encodeWav(samples), "dictation.wav");
      const result = await api<{ text: string; command?: string; empty?: boolean }>("/api/voice/transcribe", { method: "POST", body: form });
      if (result.empty) {
        toast("Didn't catch any speech.");
      } else if (result.command && el) {
        setPrevious(text);
        setText(text.slice(0, el.selectionStart) + result.text + text.slice(el.selectionEnd));
        toast(`Applied: “${result.command}”`);
      } else {
        setPrevious(text);
        const start = el?.selectionStart ?? text.length;
        const end = el?.selectionEnd ?? text.length;
        const before = text.slice(0, start);
        const joiner = before && !/\s$/.test(before) ? " " : "";
        setText(before + joiner + result.text + text.slice(end));
      }
      void history.reload();
    } catch (err) {
      const e = err as ApiError;
      toast.error(e.message);
    } finally {
      setState("idle");
    }
  }, [state, text, mode, useLocal, history]);

  // Hold Space (when not typing) or press the button.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat) return;
      const t = e.target as HTMLElement;
      if (t.tagName === "TEXTAREA" || t.tagName === "INPUT") return;
      e.preventDefault();
      void begin();
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space" && recorder.current) void finish();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [begin, finish]);

  return (
    <div>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-[30px] font-semibold tracking-[-0.035em] md:text-[36px]">Dictate & paste</h1>
          <p className="mt-1 max-w-xl text-[14.5px] text-muted">
            A scratchpad for when you&apos;re on the web. On a Mac, the desktop app does this in every app — hold <span className="keycap">⌥</span> anywhere.
          </p>
        </div>
        <Link href="/download" className="inline-flex items-center gap-2 text-[13.5px] text-ink-2 underline underline-offset-4">
          <Download className="size-4" /> Get the Mac app
        </Link>
      </div>

      <div className="mt-8 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Writing style">
              {MODES.map((m) => (
                <button key={m.id} role="radio" aria-checked={mode === m.id} onClick={() => setMode(m.id)} className={cn("rounded-full border px-3 py-1.5 text-[13px] transition-colors", mode === m.id ? "border-ink bg-ink text-paper" : "border-line hover:border-ink")}>
                  {m.label}
                </button>
              ))}
            </div>
            <span className="mono text-[11px] text-muted">{useLocal ? "recognition: on device" : "recognition: cloud"}</span>
          </div>
          <Textarea ref={area} rows={11} value={text} onChange={(e) => setText(e.target.value)} placeholder="Hold Space (outside this box) or the button below and speak. Select text and say “make this shorter” to edit it." className="mt-4 text-[16px]" />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              onPointerDown={() => void begin()}
              onPointerUp={() => void finish()}
              onPointerLeave={() => state === "listening" && void finish()}
              className={cn("relative flex h-12 items-center gap-3 rounded-full pr-5 pl-4 text-[14px] font-medium transition-colors select-none", state === "listening" ? "bg-signal text-white" : "bg-ink text-paper")}
              aria-label="Hold to dictate"
            >
              {state === "listening" ? <Square className="size-4 fill-current" /> : <Mic className="size-4" />}
              <AnimatePresence mode="wait">
                {state === "listening" ? (
                  <motion.span key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
                    <Waveform active level={level} bars={14} className="h-6 w-16" /> Release to insert
                  </motion.span>
                ) : (
                  <motion.span key="i" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {state === "working" ? "Writing…" : "Hold to talk"}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <div className="flex gap-1">
              {previous !== null && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setText(previous);
                    setPrevious(null);
                    void api("/api/analytics", { method: "POST", json: { name: "dictation_undone" } }).catch(() => undefined);
                  }}
                >
                  <Undo2 className="size-4" /> Undo
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                disabled={!text}
                onClick={async () => {
                  await navigator.clipboard.writeText(text);
                  toast("Copied — paste it anywhere");
                }}
              >
                <Copy className="size-4" /> Copy
              </Button>
            </div>
          </div>
        </Card>

        <div>
          <p className="label">Recent dictations</p>
          <ul className="mt-3 space-y-1.5">
            {history.data?.captures.length === 0 && <li className="text-[13.5px] text-muted">Nothing yet.</li>}
            {history.data?.captures.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 text-[13.5px] hover:bg-paper-2">
                <span className="truncate">{c.title}</span>
                <span className="shrink-0 text-[11.5px] text-muted">{c.source_app ? `${c.source_app} · ` : ""}{relativeTime(c.occurred_at)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12px] text-muted">Dictation history isn&apos;t added to memory. Turn history off in Settings.</p>
        </div>
      </div>

      <SmartPasteTool />
    </div>
  );
}

function SmartPasteTool() {
  const [input, setInput] = useState("");
  const [app, setApp] = useState("Slack");
  const [output, setOutput] = useState("");
  const [busy, setBusy] = useState<TransformId | null>(null);
  const [instruction, setInstruction] = useState("");
  const suggestions = useMemo(() => (input.trim() ? suggestTransforms(input, app) : []), [input, app]);

  const run = async (id: TransformId) => {
    const t = transforms[id];
    if (t.local) {
      const result = applyLocalTransform(id, input);
      if (result === null) toast("That transform doesn't fit this content.");
      else setOutput(result);
      return;
    }
    if (id === "custom" && !instruction.trim()) {
      toast("Type what you want changed first.");
      return;
    }
    setBusy(id);
    try {
      const { text } = await api<{ text: string }>("/api/smart-paste", { method: "POST", json: { text: input, transform: id, app, instruction: instruction || undefined } });
      setOutput(text);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="mt-14">
      <h2 className="text-[22px] font-semibold tracking-[-0.03em]">Smart Paste</h2>
      <p className="mt-1 text-[14px] text-muted">Reshape text for where it&apos;s going. Structural changes run on your device; language changes use one quick cloud call.</p>
      <div className="mt-5 grid gap-4 [&>*]:min-w-0 lg:grid-cols-2">
        <Card className="p-4">
          <Textarea
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={async () => {
              if (!input) {
                try {
                  const clip = await navigator.clipboard.readText();
                  if (clip) setInput(clip);
                } catch {
                  /* permission not granted; user can paste */
                }
              }
            }}
            placeholder="Paste anything — a table, notes, an email…"
            className="mono text-[13px]"
          />
          <p className="mt-2 text-[12px] text-muted">Looks like: {input.trim() ? detectKind(input) : "—"}</p>
          <p className="label mt-4">Pasting into</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {APPS.map((a) => (
              <button key={a.name} onClick={() => setApp(a.name)} className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px]", app === a.name ? "border-ink bg-paper" : "border-line")}>
                <Image src={a.logo} alt="" width={14} height={14} /> {a.name}
              </button>
            ))}
          </div>
        </Card>
        <Card className="flex flex-col p-4">
          <div className="flex flex-wrap gap-1.5">
            {suggestions.filter((id) => id !== "custom").map((id) => (
              <Button key={id} size="sm" variant="secondary" loading={busy === id} onClick={() => run(id)} title={transforms[id].hint}>
                {transforms[id].label}
                <span className={cn("mono text-[10px]", transforms[id].local ? "text-moss" : "text-muted")}>{transforms[id].local ? "local" : "AI"}</span>
              </Button>
            ))}
            {!suggestions.length && <p className="text-[13.5px] text-muted">Suggestions appear when you paste something.</p>}
          </div>
          {input.trim() && (
            <div className="mt-3 flex gap-2">
              <Input value={instruction} onChange={(e) => setInstruction(e.target.value)} placeholder="Or say what to change — “make it a friendly reply”" className="h-9 text-[13.5px]" />
              <Button size="sm" loading={busy === "custom"} onClick={() => run("custom")}>Apply</Button>
            </div>
          )}
          <pre className="code mt-4 min-h-[140px] flex-1 overflow-auto rounded-xl bg-paper p-3 text-[12.5px] leading-relaxed whitespace-pre-wrap">{output || <span className="text-faint">Result</span>}</pre>
          <Button
            size="sm"
            className="mt-3 self-end"
            disabled={!output}
            onClick={async () => {
              await navigator.clipboard.writeText(output);
              toast("Copied");
            }}
          >
            <Copy className="size-4" /> Copy result
          </Button>
        </Card>
      </div>
    </section>
  );
}
