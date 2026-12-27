"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Cpu, Cloud, FileAudio, Mic, Square, Users } from "lucide-react";
import { toast } from "sonner";
import { useMe } from "@/components/app/AppShell";
import { Waveform } from "@/components/marketing/demos/Waveform";
import { Button, Card, ErrorNote, Input, Tabs } from "@/components/ui";
import { api, ApiError } from "@/lib/client/api";
import { describeRecorderError, Recorder, type RecordedPiece, type RecorderError } from "@/lib/client/recorder";
import { drain, enqueue, onPieceSaved, pending } from "@/lib/client/upload-queue";
import { decodeToMono16k, encodeWav, TARGET_RATE } from "@/lib/client/wav";
import { localCapabilityCached, onModelProgress, transcribeLocalSegments, warmUpLocal } from "@/lib/client/local-asr";
import { useClientValue } from "@/lib/client/use-client-value";
import { createCoachTrigger, livePieceSeconds, MAX_PIECE_SECONDS } from "@/lib/text/live-pieces";
import { formatTimestamp } from "@/lib/text/chunk";
import { cn } from "@/lib/utils";

type Mode = "meeting" | "voice_note" | "upload";
type Engine = "cloud" | "local";
const PIECE_SECONDS = MAX_PIECE_SECONDS;

function RecordInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { me } = useMe();
  const [mode, setMode] = useState<Mode>((params.get("mode") as Mode) || "meeting");
  const capability = useClientValue(localCapabilityCached, null);
  const preferred = (me?.preferences?.transcription_engine as string) ?? "auto";
  const [engineChoice, setEngine] = useState<Engine | null>(null);
  const engine: Engine = engineChoice ?? (preferred === "local" && capability?.supported ? "local" : "cloud");

  const [title, setTitle] = useState("");
  const [consent, setConsent] = useState(false);
  const [tabAudio, setTabAudio] = useState(false);
  const [state, setState] = useState<"idle" | "starting" | "recording" | "finishing">("idle");
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<{ start_ms?: number | null; speaker?: string | null; text: string }[]>([]);
  const [modelProgress, setModelProgress] = useState<number | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [liveId, setLiveId] = useState<string | null>(null);

  const recorder = useRef<Recorder | null>(null);
  const captureId = useRef<string | null>(null);
  const pieceIndex = useRef(0);
  const timer = useRef<number | null>(null);
  const shipping = useRef<Promise<void>>(Promise.resolve());
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);

  useEffect(() => {
    onModelProgress((p) => setModelProgress(p));
    return () => onModelProgress(null);
  }, []);

  // One-press capture (Android/iPhone home-screen shortcut, links): /app/record?mode=voice_note&start=1
  const autoStarted = useRef(false);
  const startRef = useRef<(() => Promise<void>) | null>(null);
  const autoStart = params.get("start") === "1" && mode === "voice_note";
  useEffect(() => {
    if (!autoStart || autoStarted.current) return;
    autoStarted.current = true;
    const id = window.setTimeout(() => void startRef.current?.(), 300);
    return () => window.clearTimeout(id);
  }, [autoStart]);

  // Never lose a recording to an accidental tab close.
  useEffect(() => {
    if (state !== "recording" && state !== "finishing") return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [state]);

  // Show the transcript as pieces are processed.
  useEffect(() => {
    if (state !== "recording" || !captureId.current) return;
    const id = window.setInterval(async () => {
      try {
        const { capture } = await api<{ capture: { segments: typeof transcript } }>(`/api/captures/${captureId.current}`);
        setTranscript(capture.segments ?? []);
      } catch {
        /* transient */
      }
    }, 8000);
    return () => window.clearInterval(id);
  }, [state]);

  // Words appear the moment a piece is transcribed; the poll above only catches up.
  useEffect(
    () =>
      onPieceSaved((piece) => {
        if (piece.captureId !== captureId.current || piece.onDevice || !piece.segments.length) return;
        setTranscript((t) => [...t, ...piece.segments].sort((a, b) => (a.start_ms ?? 0) - (b.start_ms ?? 0)));
      }),
    [],
  );

  const shipPiece = useCallback(
    async (samples: Float32Array, offsetMs: number, channel: RecordedPiece["channel"] = "mixed") => {
      if (!captureId.current || samples.length < TARGET_RATE * 0.5) return;
      const index = pieceIndex.current++;
      if (engine === "local") {
        try {
          const segments = await transcribeLocalSegments(samples, offsetMs);
          setTranscript((t) => [...t, ...segments]);
          await enqueue({ captureId: captureId.current, index, offsetMs, channel, segments: JSON.stringify(segments) });
          return;
        } catch {
          toast("On-device recognition failed for a section — sending it to the cloud instead.");
        }
      }
      await enqueue({ captureId: captureId.current, index, offsetMs, channel, audio: encodeWav(samples) });
    },
    [engine],
  );

  const start = async () => {
    setError(null);
    if (mode === "meeting" && !consent) {
      setError("Please confirm everyone knows this meeting is being recorded.");
      return;
    }
    setState("starting");
    try {
      if (engine === "local") await warmUpLocal();
      const rec = new Recorder();
      rec.onLevel = (v) => setLevel(v);
      // One at a time and in order; pieces wait here until the capture exists.
      let begin: () => void = () => undefined;
      shipping.current = new Promise<void>((resolve) => (begin = resolve));
      rec.onPiece = (piece) => {
        shipping.current = shipping.current.then(() => shipPiece(piece.samples, piece.offsetMs, piece.channel)).catch((err) => console.warn("[record]", (err as Error).message));
      };
      await rec.start({ includeTabAudio: mode === "meeting" && tabAudio, minPieceSeconds: mode === "meeting" ? livePieceSeconds(engine === "local") : undefined });
      recorder.current = rec;
      const { capture } = await api<{ capture: { id: string } }>("/api/captures", {
        method: "POST",
        json: { kind: mode, title: title || undefined, live: true, consent: mode === "meeting" ? consent : undefined, clientId: crypto.randomUUID() },
      });
      captureId.current = capture.id;
      setLiveId(capture.id);
      pieceIndex.current = 0;
      setTranscript([]);
      setElapsed(0);
      begin();
      setState("recording");
      try {
        wakeLock.current = await (navigator as Navigator & { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request("screen") ?? null;
      } catch {
        /* optional */
      }
      timer.current = window.setInterval(() => {
        setElapsed(Math.floor(rec.seconds));
      }, 1000);
    } catch (err) {
      const code = (err as { code?: RecorderError }).code;
      setError(code ? describeRecorderError(code) : (err as Error).message);
      if (recorder.current) recorder.current.onPiece = undefined;
      await recorder.current?.stop();
      recorder.current = null;
      setState("idle");
    }
  };

  useEffect(() => {
    startRef.current = start;
  });

  const stop = async () => {
    if (!recorder.current || !captureId.current) return;
    setState("finishing");
    setLiveId(null);
    if (timer.current) window.clearInterval(timer.current);
    await wakeLock.current?.release().catch(() => undefined);
    const rec = recorder.current;
    const duration = Math.round(rec.seconds);
    await rec.stop();
    recorder.current = null;
    await shipping.current;
    const id = captureId.current;
    setUploadProgress("Uploading the last section…");
    await drain();
    const left = await pending(id);
    if (left.length) {
      setUploadProgress(null);
      setState("idle");
      setError("Some of the recording hasn't uploaded yet (it's saved in this browser). It will finish automatically when you're back online — then open it from Memory and press Process.");
      return;
    }
    try {
      await api(`/api/captures/${id}/finish`, { method: "POST", json: { durationSeconds: duration, expectedPieces: pieceIndex.current } });
      toast.success(mode === "meeting" ? "Meeting saved. Summarising now." : "Saved.");
      router.push(`/app/memory/${id}`);
    } catch (err) {
      setError((err as ApiError).message);
      setState("idle");
    } finally {
      setUploadProgress(null);
    }
  };

  /** Sends the last few seconds now, so a question asked right away includes them. */
  const catchUp = async () => {
    recorder.current?.flush();
    await Promise.race([shipping.current.then(() => drain()), new Promise((r) => setTimeout(r, 8000))]);
  };

  const upload = async (file: File) => {
    setError(null);
    setState("finishing");
    try {
      setUploadProgress("Reading the file on your device…");
      const samples = await decodeToMono16k(file);
      const { capture } = await api<{ capture: { id: string } }>("/api/captures", {
        method: "POST",
        json: { kind: "recording", title: title || file.name.replace(/\.[^.]+$/, ""), live: true, clientId: `${file.name}-${file.size}-${file.lastModified}` },
      });
      captureId.current = capture.id;
      const per = PIECE_SECONDS * TARGET_RATE;
      const pieces = Math.ceil(samples.length / per);
      for (let i = 0; i < pieces; i += 1) {
        setUploadProgress(engine === "local" ? `Transcribing on device… ${i + 1}/${pieces}` : `Preparing ${i + 1}/${pieces}…`);
        const slice = samples.subarray(i * per, (i + 1) * per);
        pieceIndex.current = i;
        await shipPiece(new Float32Array(slice), Math.round((i * per * 1000) / TARGET_RATE));
      }
      pieceIndex.current = pieces;
      setUploadProgress("Uploading and transcribing…");
      await drain();
      if ((await pending(capture.id)).length) throw new Error("Upload paused — it will resume automatically. You can leave this page.");
      await api(`/api/captures/${capture.id}/finish`, { method: "POST", json: { durationSeconds: Math.round(samples.length / TARGET_RATE), expectedPieces: pieces } });
      router.push(`/app/memory/${capture.id}`);
    } catch (err) {
      setError((err as Error).message.includes("decode") ? "This file format couldn't be read by your browser. Try MP3, M4A, WAV or WebM." : (err as Error).message);
      setState("idle");
    } finally {
      setUploadProgress(null);
    }
  };

  const recording = state === "recording";

  return (
    <div>
      <h1 className="text-[30px] font-semibold tracking-[-0.035em] md:text-[36px]">Record</h1>
      <p className="mt-1 text-[14.5px] text-muted">Recording only happens while this page shows the red indicator. Stop any time.</p>

      {!recording && state !== "finishing" && (
        <div className="mt-6">
          <Tabs<Mode>
            value={mode}
            onChange={setMode}
            items={[
              { value: "meeting", label: <span className="flex items-center gap-2"><Users className="size-4" />Meeting</span> },
              { value: "voice_note", label: <span className="flex items-center gap-2"><Mic className="size-4" />Voice note</span> },
              { value: "upload", label: <span className="flex items-center gap-2"><FileAudio className="size-4" />Upload recording</span> },
            ]}
          />
        </div>
      )}

      <div className="mt-8 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1.2fr_1fr]">
        <Card className={cn("relative overflow-hidden p-6 md:p-8", recording && "border-signal")}>
          {!recording && state !== "finishing" && (
            <div className="space-y-5">
              <Input placeholder={mode === "meeting" ? "Meeting name (optional) — e.g. Northwind weekly" : "Title (optional)"} value={title} onChange={(e) => setTitle(e.target.value)} />

              <div>
                <p className="label mb-2">Transcription</p>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setEngine("cloud")} className={cn("rounded-xl border p-3 text-left transition-colors", engine === "cloud" ? "border-ink bg-paper" : "border-line hover:border-ink-2")}>
                    <span className="flex items-center gap-2 text-[14px] font-medium"><Cloud className="size-4" /> Cloud</span>
                    <span className="mt-1 block text-[12px] text-muted">Fastest, speaker turns. Uses cloud minutes.</span>
                  </button>
                  <button
                    onClick={() => capability?.supported && setEngine("local")}
                    disabled={!capability?.supported}
                    className={cn("rounded-xl border p-3 text-left transition-colors disabled:opacity-50", engine === "local" ? "border-ink bg-paper" : "border-line hover:border-ink-2")}
                  >
                    <span className="flex items-center gap-2 text-[14px] font-medium"><Cpu className="size-4" /> On this device</span>
                    <span className="mt-1 block text-[12px] text-muted">{capability?.supported ? "Private, free. Downloads a model once." : capability?.reason}</span>
                  </button>
                </div>
              </div>

              {mode === "meeting" && (
                <>
                  <label className="flex items-start gap-3 text-[14px]">
                    <input type="checkbox" checked={tabAudio} onChange={(e) => setTabAudio(e.target.checked)} className="mt-1 size-4 accent-ink" />
                    <span>
                      Also capture audio from a browser tab (Google Meet, Zoom or Teams on the web)
                      <span className="block text-[12.5px] text-muted">Your browser will ask which tab to share — tick “Share tab audio”. For desktop meeting apps, use the ResolveX Mac app.</span>
                    </span>
                  </label>
                  <label className="flex items-start gap-3 rounded-xl border border-line bg-paper p-3 text-[14px]">
                    <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-4 accent-ink" />
                    <span>I&apos;ve told everyone in this meeting that it&apos;s being recorded and transcribed, and have their consent where required.</span>
                  </label>
                </>
              )}

              {mode === "upload" ? (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-ink-2 px-6 py-10 text-center transition-colors hover:bg-paper">
                  <FileAudio className="size-6 text-muted" />
                  <span className="mt-3 text-[15px] font-medium">Choose an audio or video file</span>
                  <span className="mt-1 text-[12.5px] text-muted">MP3, M4A, WAV, WebM, MP4. It&apos;s decoded on your device and sent in small pieces.</span>
                  <input type="file" accept="audio/*,video/*" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
                </label>
              ) : (
                <Button variant="signal" size="lg" className="rx-rec-ring w-full !bg-brick hover:!bg-brick" loading={state === "starting"} onClick={start}>
                  <span className="size-2.5 rounded-full bg-white" /> Start {mode === "meeting" ? "recording meeting" : "voice note"}
                </Button>
              )}
              {modelProgress !== null && state === "starting" && <p className="text-[12.5px] text-muted">Downloading on-device model… {modelProgress}% (one time)</p>}
            </div>
          )}

          {(recording || state === "finishing") && (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="flex items-center gap-2 rounded-full bg-signal-wash px-3 py-1 text-[12.5px] text-signal-ink">
                {recording ? <span className="live-dot" /> : <span className="size-2 animate-spin rounded-full border border-signal border-t-transparent" />}
                {recording ? "Recording" : "Finishing"}
              </div>
              <p className="display mt-6 text-[72px] tabular-nums">{formatTimestamp(elapsed * 1000) || "0:00"}</p>
              <Waveform active={recording} level={level} bars={36} className="mt-4 h-12 w-72 text-ink" />
              <p className="mt-4 text-[13px] text-muted">{engine === "local" ? "Transcribing on this device" : "Transcribing in the cloud"} · {mode === "meeting" ? "saved at every pause" : `saved every ${PIECE_SECONDS}s`}</p>
              {uploadProgress && <p className="mt-2 text-[13px] text-amber">{uploadProgress}</p>}
              {recording && (
                <Button size="lg" className="mt-8" onClick={stop}>
                  <Square className="size-4 fill-current" /> Stop & save
                </Button>
              )}
            </div>
          )}
          {state === "finishing" && !recording && mode === "upload" && uploadProgress && (
            <p className="mt-2 text-center text-[13px] text-muted">You can keep this tab open in the background.</p>
          )}
        </Card>

        <div>
          <p className="label">Live transcript</p>
          <div className="mt-3 max-h-[460px] space-y-3 overflow-y-auto rounded-2xl border border-line bg-card p-5 quiet-scroll">
            <AnimatePresence initial={false}>
              {transcript.length === 0 && (
                <p className="text-[14px] text-muted">{recording ? (mode === "meeting" ? "Words appear a few seconds after someone stops talking." : `The first section appears after about ${PIECE_SECONDS} seconds.`) : "Start recording to see the transcript build up here."}</p>
              )}
              {transcript.map((s, i) => (
                <motion.p key={`${s.start_ms}-${i}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-[14px] leading-relaxed">
                  <span className="mono mr-2 text-[11px] text-muted">{formatTimestamp(s.start_ms ?? 0)}</span>
                  {s.speaker && <span className="text-muted">{s.speaker} — </span>}
                  {s.text}
                </motion.p>
              ))}
            </AnimatePresence>
          </div>
          {recording && liveId && <LiveHelp captureId={liveId} catchUp={catchUp} />}
        </div>
      </div>
      {error && (
        <div className="mt-6">
          <ErrorNote message={error} />
        </div>
      )}
    </div>
  );
}

const QUICK = ["What should I say?", "Summarise so far", "What questions should I ask?", "What have I committed to?"];

type Coach = { question: string; suggestions: string[]; facts?: { text: string; source: string }[] };

/** In-meeting help: automatic suggestions when someone asks you something, plus quick asks. */
function LiveHelp({ captureId, catchUp }: { captureId: string; catchUp: () => Promise<void> }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [answer, setAnswer] = useState<{ q: string; text: string } | null>(null);
  const [auto, setAuto] = useState(true);
  const [coach, setCoach] = useState<Coach | null>(null);
  const lastQuestion = useRef<string | null>(null);

  useEffect(() => {
    if (!auto) return;
    const trigger = createCoachTrigger(async () => {
      const res = await api<Coach & { question: string | null }>(`/api/captures/${captureId}/live`, { method: "POST", json: { lastQuestion: lastQuestion.current } });
      if (!res.question || !res.suggestions.length) return false;
      lastQuestion.current = res.question;
      setCoach(res);
      return true;
    });
    const off = onPieceSaved((piece) => {
      if (piece.captureId === captureId && piece.channel !== "mic") trigger.poke();
    });
    return () => {
      off();
      trigger.stop();
    };
  }, [auto, captureId]);

  const ask = async (q: string) => {
    setBusy(q);
    try {
      await catchUp();
      const res = await api<{ message: { content: string } }>("/api/assistant", { method: "POST", json: { message: q, meetingCaptureId: captureId } });
      setAnswer({ q, text: res.message.content });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(null);
    }
  };
  return (
    <div className="mt-4 space-y-3">
      <AnimatePresence>
        {coach && (
          <motion.div key={coach.question} initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 28 }} className="rounded-2xl border border-signal bg-card p-4">
            <p className="text-[12.5px] text-signal-ink">They asked</p>
            <p className="mt-0.5 text-[17px]">“{coach.question}”</p>
            <p className="mt-3 text-[12.5px] text-muted">You could say</p>
            <ul className="mt-1 space-y-1.5">
              {coach.suggestions.map((s) => (
                <li key={s} className="rounded-xl bg-paper px-3 py-2 text-[14px] leading-snug">{s}</li>
              ))}
            </ul>
            {!!coach.facts?.length && (
              <div className="mt-3 border-t border-line-2 pt-2 text-[12.5px] text-muted">
                {coach.facts.map((f) => <p key={f.text}>From memory: {f.text} — {f.source}</p>)}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="rounded-2xl border border-ink bg-night p-4 text-paper">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] text-[#9aa7bd]">Live help · uses the call so far and your memory</p>
          <button onClick={() => setAuto((v) => !v)} className={cn("rounded-full px-2.5 py-1 text-[12px]", auto ? "bg-signal text-white" : "bg-night-2 text-[#9aa7bd]")}>
            {auto ? "Auto-suggest on" : "Auto-suggest off"}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK.map((q) => (
            <button key={q} onClick={() => ask(q)} disabled={Boolean(busy)} className="rounded-full border border-night-line px-3 py-1.5 text-[12.5px] transition-colors hover:border-paper disabled:opacity-50">
              {busy === q ? "Thinking…" : q}
            </button>
          ))}
        </div>
        {answer && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 border-t border-night-line pt-3 text-[14px] leading-relaxed whitespace-pre-wrap text-[#e6ecf5]">
            <p className="mb-1 text-[15px] text-paper">{answer.q}</p>
            {answer.text}
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function RecordPage() {
  return (
    <Suspense>
      <RecordInner />
    </Suspense>
  );
}
