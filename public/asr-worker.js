// On-device speech recognition (Whisper via transformers.js) in a worker.
// The model is downloaded once from Hugging Face and cached by the browser;
// audio never leaves the device in this mode.
const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
let loading = null;
let current = null;

async function load(model, device) {
  if (current && current.model === model) return current.pipe;
  if (loading) return loading;
  loading = (async () => {
    const { pipeline, env } = await import(LIB);
    env.allowLocalModels = false;
    const pipe = await pipeline("automatic-speech-recognition", model, {
      device,
      dtype: device === "webgpu" ? "fp32" : "q8",
      progress_callback: (p) => {
        if (p.status === "progress") self.postMessage({ type: "progress", file: p.file, progress: p.progress });
      },
    });
    current = { model, pipe };
    loading = null;
    return pipe;
  })();
  return loading;
}

self.onmessage = async (event) => {
  const { id, type, model, device, audio, language } = event.data;
  try {
    const pipe = await load(model, device);
    if (type === "load") {
      self.postMessage({ id, type: "ready" });
      return;
    }
    const output = await pipe(audio, {
      chunk_length_s: 30,
      stride_length_s: 5,
      return_timestamps: type === "segments",
      ...(language && language !== "auto" && !model.endsWith(".en") ? { language, task: "transcribe" } : {}),
    });
    self.postMessage({ id, type: "result", text: output.text, chunks: output.chunks || null });
  } catch (error) {
    self.postMessage({ id, type: "error", error: String((error && error.message) || error) });
  }
};
