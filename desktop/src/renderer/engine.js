// Hidden audio engine: captures microphone (and, for meetings, system audio
// as a separate channel) as 16 kHz mono float samples.
const RATE = 16000;
let ctx = null;
let streams = [];
let channels = {}; // name → { chunks, taken, cutter }
let live = false; // long recordings send pieces as they go
let total = 0;
let levelTimer = 0;

function collector(source, name) {
  const channel = channels[name];
  const node = ctx.createScriptProcessor(2048, 1, 1);
  node.onaudioprocess = (e) => {
    const data = new Float32Array(e.inputBuffer.getChannelData(0));
    channel.chunks.push(data);
    if (live && channel.cutter.push(data, RATE)) {
      const piece = takeChannel(name, true);
      if (piece) window.rx.enginePiece(piece);
    }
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

/** What a channel has heard since its last piece; null when it was pure silence. */
function takeChannel(name, atPause = false) {
  const channel = channels[name];
  if (!channel) return null;
  const all = flatten(channel.chunks);
  const samples = all.slice(0, all.length - (atPause ? Math.round(channel.cutter.carrySeconds * RATE) : 0));
  const lead = live ? Math.min(samples.length, Math.round(channel.cutter.leadSeconds * RATE)) : 0;
  const silent = live && channel.cutter.silent;
  const offsetMs = Math.round(((channel.taken + lead) / RATE) * 1000);
  channel.chunks = samples.length < all.length ? [all.slice(samples.length)] : [];
  channel.taken += samples.length;
  channel.cutter.reset();
  return samples.length && !silent ? { channel: name, samples: lead ? samples.slice(lead) : samples, offsetMs } : null;
}

const newChannel = (minSeconds) => ({ chunks: [], taken: 0, cutter: new RXLive.PauseCutter({ minSeconds, maxSeconds: RXLive.MAX_PIECE_SECONDS }) });

async function start({ mode, system, minSeconds = RXLive.MAX_PIECE_SECONDS }) {
  await stopAll();
  channels = { mic: newChannel(minSeconds) };
  live = mode === "meeting";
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
        channels.system = newChannel(minSeconds);
        collector(ctx.createMediaStreamSource(display), "system");
        gotSystem = true;
      }
    } catch (error) {
      console.warn("system audio unavailable", error);
    }
  }
  return { system: gotSystem };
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
      window.rx.engineReply({ id, pieces: ["system", "mic"].map((c) => takeChannel(c)).filter(Boolean) });
    } else if (command === "stop") {
      const pieces = ["system", "mic"].map((c) => takeChannel(c)).filter(Boolean);
      await stopAll();
      const mic = pieces.find((p) => p.channel === "mic");
      window.rx.engineReply({ id, samples: mic?.samples ?? new Float32Array(), pieces, seconds: total / RATE });
    }
  } catch (error) {
    window.rx.engineReply({ id, error: error.message, code: error.code });
  }
});
