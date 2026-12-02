"use client";

/**
 * On-device transcription. Chooses a Whisper size the machine can run
 * comfortably; on low-powered devices it recommends cloud transcription so
 * dictation stays fast.
 */
export type LocalCapability = { supported: boolean; model: string | null; device: "webgpu" | "wasm"; reason: string };

export function localCapability(): LocalCapability {
  if (typeof window === "undefined" || typeof Worker === "undefined") return { supported: false, model: null, device: "wasm", reason: "Not supported in this browser." };
  const cores = navigator.hardwareConcurrency || 2;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const gpu = "gpu" in navigator;
  if (gpu && cores >= 8 && memory >= 8) return { supported: true, model: "onnx-community/whisper-base", device: "webgpu", reason: "Fast machine with GPU — base model." };
  if (cores >= 4 && memory >= 4) return { supported: true, model: "onnx-community/whisper-tiny", device: gpu ? "webgpu" : "wasm", reason: "Tiny model for this machine." };
  return { supported: false, model: null, device: "wasm", reason: "This device is likely too slow for on-device recognition; cloud mode will be faster." };
}

let cachedCapability: LocalCapability | null = null;
/** Stable (memoised) capability object, safe for useSyncExternalStore. */
export function localCapabilityCached() {
  if (!cachedCapability) cachedCapability = localCapability();
  return cachedCapability;
}

let worker: Worker | null = null;
let seq = 0;
const pending = new Map<number, { resolve: (v: { text: string; chunks: { timestamp: [number, number]; text: string }[] | null }) => void; reject: (e: Error) => void }>();
let progressListener: ((pct: number) => void) | null = null;

function getWorker() {
  if (!worker) {
    worker = new Worker("/asr-worker.js", { type: "module" });
    worker.onmessage = (event) => {
      const { id, type, text, chunks, error, progress } = event.data;
      if (type === "progress") {
        progressListener?.(Math.round(progress ?? 0));
        return;
      }
      const entry = pending.get(id);
      if (!entry) return;
      pending.delete(id);
      if (type === "error") entry.reject(new Error(error));
      else entry.resolve({ text: text ?? "", chunks: chunks ?? null });
    };
  }
  return worker;
}

export function onModelProgress(fn: ((pct: number) => void) | null) {
  progressListener = fn;
}

function call(type: "load" | "text" | "segments", audio?: Float32Array, language?: string) {
  const cap = localCapability();
  if (!cap.model) return Promise.reject(new Error(cap.reason));
  const id = ++seq;
  return new Promise<{ text: string; chunks: { timestamp: [number, number]; text: string }[] | null }>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, type, model: cap.model, device: cap.device, audio, language });
  });
}

export const warmUpLocal = () => call("load");
export const transcribeLocal = async (audio: Float32Array, language?: string) => (await call("text", audio, language)).text.trim();
export const transcribeLocalSegments = async (audio: Float32Array, offsetMs: number, language?: string) => {
  const result = await call("segments", audio, language);
  return (result.chunks ?? [{ timestamp: [0, 0] as [number, number], text: result.text }])
    .filter((c) => c.text.trim())
    .map((c) => ({ start_ms: offsetMs + Math.round((c.timestamp?.[0] ?? 0) * 1000), text: c.text.trim() }));
};
