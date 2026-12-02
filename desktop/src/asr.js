// On-device speech recognition with Whisper (transformers.js + ONNX Runtime,
// running natively in the main process). Model size is chosen from the
// machine's capability; weak machines are steered to cloud recognition.
const os = require("node:os");
const path = require("node:path");
const { app } = require("electron");

function capability() {
  const cores = os.cpus().length;
  const memGb = os.totalmem() / 1024 ** 3;
  const appleSilicon = process.platform === "darwin" && process.arch === "arm64";
  if (appleSilicon && memGb >= 16) return { supported: true, model: "onnx-community/whisper-small", label: "Whisper small (Apple silicon)" };
  if ((appleSilicon && memGb >= 8) || (cores >= 8 && memGb >= 16)) return { supported: true, model: "onnx-community/whisper-base", label: "Whisper base" };
  if (cores >= 4 && memGb >= 8) return { supported: true, model: "onnx-community/whisper-tiny", label: "Whisper tiny" };
  return { supported: false, model: null, label: "Cloud recommended — this machine would be slow on device" };
}

let pipe = null;
let loading = null;

async function load(onProgress) {
  const cap = capability();
  if (!cap.supported) throw new Error(cap.label);
  if (pipe) return pipe;
  if (!loading) {
    loading = (async () => {
      const { pipeline, env } = await import("@huggingface/transformers");
      env.cacheDir = path.join(app.getPath("userData"), "models");
      env.allowLocalModels = true;
      pipe = await pipeline("automatic-speech-recognition", cap.model, {
        dtype: "q8",
        progress_callback: (p) => p.status === "progress" && onProgress?.(Math.round(p.progress || 0)),
      });
      return pipe;
    })().finally(() => {
      loading = null;
    });
  }
  return loading;
}

async function transcribe(samples, { language, timestamps = false, onProgress } = {}) {
  const p = await load(onProgress);
  const cap = capability();
  const out = await p(samples, {
    chunk_length_s: 30,
    stride_length_s: 5,
    return_timestamps: timestamps,
    ...(language && language !== "auto" && !cap.model.endsWith(".en") ? { language, task: "transcribe" } : {}),
  });
  return { text: String(out.text || "").trim(), chunks: out.chunks || null };
}

module.exports = { capability, load, transcribe };
