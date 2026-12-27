"use client";

import { createWorkerPool } from "@/lib/text/worker-pool";

/**
 * Durable upload queue for recording pieces (IndexedDB). A piece is removed
 * only after the server confirms it, so closing the tab, a flaky network or a
 * crash never silently loses audio — pending pieces resume on next visit.
 */
type Piece = {
  key: string;
  captureId: string;
  index: number;
  offsetMs: number;
  channel: "mic" | "system" | "mixed";
  audio?: Blob;
  segments?: string;
  createdAt: number;
};

const DB = "resolvex";
const STORE = "pieces";

function open() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "key" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>) {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const request = fn(db.transaction(STORE, mode).objectStore(STORE));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function enqueue(piece: Omit<Piece, "key" | "createdAt">) {
  await tx("readwrite", (s) => s.put({ ...piece, key: `${piece.captureId}:${piece.index}:${piece.channel}`, createdAt: Date.now() }));
  pool.wake();
}

export async function pending(captureId?: string) {
  const all = (await tx("readonly", (s) => s.getAll())) as Piece[];
  return captureId ? all.filter((p) => p.captureId === captureId) : all;
}

const listeners = new Set<(state: { pending: number; error: string | null }) => void>();

export function onQueueChange(fn: (state: { pending: number; error: string | null }) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

type Saved = { captureId: string; channel: Piece["channel"]; segments: { start_ms?: number | null; speaker?: string | null; text: string }[]; onDevice: boolean };
const savedListeners = new Set<(piece: Saved) => void>();

/** Called as soon as the server has transcribed and stored a piece. */
export function onPieceSaved(fn: (piece: Saved) => void) {
  savedListeners.add(fn);
  return () => {
    savedListeners.delete(fn);
  };
}

async function notify(error: string | null = null) {
  const count = (await pending()).length;
  listeners.forEach((l) => l({ pending: count, error }));
}

/** Pieces being sent, plus those already stored (so a stale read can't send one again). */
const taken = new Set<string>();

// A few at once, so a question never waits behind the sentence before it.
const pool = createWorkerPool(3, async () => {
  let backoff = 1000;
  for (;;) {
    const pieces = (await pending()).filter((p) => !taken.has(p.key)).sort((a, b) => a.createdAt - b.createdAt);
    if (!pieces.length) break;
    // What other people said goes first: live help answers their questions.
    const piece = pieces.find((p) => p.channel === "system") ?? pieces[0];
    taken.add(piece.key);
    const form = new FormData();
    form.set("index", String(piece.index));
    form.set("offsetMs", String(piece.offsetMs));
    form.set("channel", piece.channel);
    if (piece.audio) form.set("audio", piece.audio, `piece-${piece.index}.wav`);
    if (piece.segments) form.set("segments", piece.segments);
    try {
      const response = await fetch(`/api/captures/${piece.captureId}/segments`, { method: "POST", body: form });
      if (response.ok || response.status === 404) {
        await tx("readwrite", (s) => s.delete(piece.key));
        backoff = 1000;
        if (response.ok) {
          const saved = (await response.json().catch(() => ({}))) as { segments?: Saved["segments"] };
          savedListeners.forEach((l) => l({ captureId: piece.captureId, channel: piece.channel, segments: saved.segments ?? [], onDevice: Boolean(piece.segments) }));
        }
        await notify();
        continue;
      }
      const body = (await response.json().catch(() => ({}))) as { error?: string; code?: string };
      if (response.status === 402) {
        // Out of cloud minutes: keep the audio, stop retrying, tell the user.
        await notify(body.error ?? "Usage limit reached.");
        taken.delete(piece.key);
        break;
      }
      await notify(body.error ?? "Upload failed, retrying…");
    } catch {
      await notify("Offline — recording is saved and will upload when you're back.");
    }
    taken.delete(piece.key);
    await new Promise((r) => setTimeout(r, backoff));
    backoff = Math.min(backoff * 2, 30_000);
  }
});

/** Sends everything that's waiting; resolves when nothing is left to try. */
export function drain(): Promise<void> {
  pool.wake();
  return pool.idle();
}

if (typeof window !== "undefined") {
  window.addEventListener("online", () => void drain());
}
