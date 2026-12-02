// Hidden audio engine: captures microphone (and, for meetings, system audio
// as a separate channel) as 16 kHz mono float samples.
const RATE = 16000;
let ctx = null;
let streams = [];
let channels = { mic: [], system: [] };
let taken = 0;
let total = 0;
let levelTimer = 0;

function collector(source, name) {
  const node = ctx.createScriptProcessor(4096, 1, 1);
  node.onaudioprocess = (e) => {
    const data = new Float32Array(e.inputBuffer.getChannelData(0));
    channels[name].push(data);
    if (name === "mic") {
      total += data.length;
      const now = performance.now();
      if (now - levelTimer > 50) {
        levelTimer = now;
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) sum += data[i] * data[i];
        window.rx.engineLevel(Math.min(1, Math.sqrt(sum / (data.length / 4)) * 6));
      }
    }
  };
  source.connect(node);
  const mute = ctx.createGain();
  mute.gain.value = 0;
  node.connect(mute).connect(ctx.destination);
}

function flatten(list) {
  const length = list.reduce((n, c) => n + c.length, 0);
  const out = new Float32Array(length);
  let o = 0;
  for (const c of list) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

async function start({ mode, system }) {
  await stopAll();
  channels = { mic: [], system: [] };
  taken = 0;
  total = 0;
  let mic;
  try {
    mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  } catch (error) {
    throw Object.assign(new Error("Microphone access is blocked."), { code: "permission" });
  }
  ctx = new AudioContext({ sampleRate: RATE });
  streams.push(mic);
  collector(ctx.createMediaStreamSource(mic), "mic");
  let gotSystem = false;
  if (mode === "meeting" && system) {
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ audio: true, video: true });
      display.getVideoTracks().forEach((t) => t.stop());
      if (display.getAudioTracks().length) {
        streams.push(display);
        collector(ctx.createMediaStreamSource(display), "system");
        gotSystem = true;
      }
    } catch (error) {
      console.warn("system audio unavailable", error);
    }
  }
  return { system: gotSystem };
}

function take() {
  const offsetMs = Math.round((taken / RATE) * 1000);
  const mic = flatten(channels.mic);
  const system = flatten(channels.system);
  channels = { mic: [], system: [] };
  taken += mic.length;
  return { mic, system, offsetMs };
}

async function stopAll() {
  streams.forEach((s) => s.getTracks().forEach((t) => t.stop()));
  streams = [];
  if (ctx) await ctx.close().catch(() => {});
  ctx = null;
}

window.rx.onEngineCommand(async ({ id, command, ...payload }) => {
  try {
    if (command === "start") {
      const result = await start(payload);
      window.rx.engineReply({ id, ...result });
    } else if (command === "take") {
      const { mic, system, offsetMs } = take();
      window.rx.engineReply({ id, mic, system, offsetMs });
    } else if (command === "stop") {
      const { mic, system, offsetMs } = take();
      await stopAll();
      window.rx.engineReply({ id, samples: mic, mic, system, offsetMs, seconds: total / RATE });
    }
  } catch (error) {
    window.rx.engineReply({ id, error: error.message, code: error.code });
  }
});
