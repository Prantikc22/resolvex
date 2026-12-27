// Durable upload queue for meeting pieces. Each piece is written to disk
// before upload and deleted only after the server confirms it, so a crash,
// sleep or network drop never loses audio.
const fs = require("node:fs");
const path = require("node:path");
const { app } = require("electron");
const { getSettings, getToken } = require("./store");
const { createWorkerPool } = require("./shared/text");

const dir = () => path.join(app.getPath("userData"), "pending-pieces");
let listener = () => {};
let savedListener = () => {};

function onChange(fn) {
  listener = fn;
}

/** Called as soon as the server has transcribed and stored a piece. */
function onSaved(fn) {
  savedListener = fn;
}

function pending() {
  try {
    return fs.readdirSync(dir()).filter((f) => f.endsWith(".json")).sort();
  } catch {
    return [];
  }
}

function enqueue(piece) {
  fs.mkdirSync(dir(), { recursive: true });
  const base = `${Date.now()}-${piece.captureId}-${String(piece.index).padStart(5, "0")}-${piece.channel}`;
  if (piece.wav) fs.writeFileSync(path.join(dir(), `${base}.wav`), piece.wav);
  const meta = { ...piece, wav: undefined, wavFile: piece.wav ? `${base}.wav` : null };
  fs.writeFileSync(path.join(dir(), `${base}.json`), JSON.stringify(meta));
  void drain();
}

async function uploadOne(file) {
  const meta = JSON.parse(fs.readFileSync(path.join(dir(), file), "utf8"));
  const form = new FormData();
  form.set("index", String(meta.index));
  form.set("offsetMs", String(meta.offsetMs));
  form.set("channel", meta.channel);
  if (meta.segments) form.set("segments", JSON.stringify(meta.segments));
  if (meta.wavFile) form.set("audio", new Blob([fs.readFileSync(path.join(dir(), meta.wavFile))], { type: "audio/wav" }), "piece.wav");
  const response = await fetch(`${getSettings().apiUrl}/api/captures/${meta.captureId}/segments`, {
    method: "POST",
    headers: { Authorization: `Bearer ${getToken()}` },
    body: form,
  });
  if (response.ok || response.status === 404) {
    fs.rmSync(path.join(dir(), file), { force: true });
    if (meta.wavFile) fs.rmSync(path.join(dir(), meta.wavFile), { force: true });
    if (response.ok) savedListener({ captureId: meta.captureId, channel: meta.channel });
    return { ok: true };
  }
  const body = await response.json().catch(() => ({}));
  return { ok: false, status: response.status, error: body.error };
}

/** Pieces being sent, plus those already stored (so a stale listing can't send one again). */
const taken = new Set();

// A few at once, so a question never waits behind the sentence before it.
const pool = createWorkerPool(3, async () => {
  let backoff = 1000;
  for (;;) {
    listener({ pending: pending().length });
    const files = pending().filter((f) => !taken.has(f));
    if (!files.length) break;
    // What other people said goes first: live help answers their questions.
    const file = files.find((f) => f.endsWith("-system.json")) ?? files[0];
    taken.add(file);
    let result;
    try {
      result = await uploadOne(file);
    } catch {
      result = { ok: false, status: 0, error: "Offline — saved on this Mac, will upload when you're back online." };
    }
    if (result.ok) {
      backoff = 1000;
      continue;
    }
    taken.delete(file);
    listener({ pending: pending().length, error: result.error });
    if (result.status === 402 || result.status === 401) break; // needs user action
    await new Promise((r) => setTimeout(r, backoff));
    backoff = Math.min(backoff * 2, 60_000);
  }
});

/** Starts sending whatever is waiting. Offline, it keeps retrying in the background. */
function drain() {
  pool.wake();
}

function pendingFor(captureId) {
  return pending().filter((f) => f.includes(captureId)).length;
}

module.exports = { enqueue, drain, onChange, onSaved, pendingFor, pending };
