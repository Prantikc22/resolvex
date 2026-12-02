"use client";

import { concat, downsample, level as rms, TARGET_RATE } from "@/lib/client/wav";

export type RecorderError = "permission_denied" | "no_device" | "unsupported" | "in_use" | "unknown";

export function describeRecorderError(code: RecorderError) {
  switch (code) {
    case "permission_denied":
      return "Microphone access is blocked. Allow it in your browser's site settings (the icon left of the address bar), then try again.";
    case "no_device":
      return "No microphone was found. Plug one in or check your system sound settings.";
    case "in_use":
      return "Your microphone is being used by another app. Close it and try again.";
    case "unsupported":
      return "This browser can't record audio. Use a recent Chrome, Edge, Safari or Firefox — or the ResolveX Mac app.";
    default:
      return "The microphone couldn't start. Try again, or reload the page.";
  }
}

/**
 * Captures microphone (and optionally tab/system) audio as 16 kHz mono
 * samples. Emits a level for meters and lets callers take the samples
 * gathered since the last take, which is how long recordings are chunked.
 */
export class Recorder {
  private ctx: AudioContext | null = null;
  private streams: MediaStream[] = [];
  private node: ScriptProcessorNode | null = null;
  private buffer: Float32Array[] = [];
  private total = 0;
  private taken = 0;
  onLevel?: (value: number) => void;

  get seconds() {
    return this.total / TARGET_RATE;
  }

  get takenSeconds() {
    return this.taken / TARGET_RATE;
  }

  async start(options: { includeTabAudio?: boolean } = {}) {
    if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error("unsupported"), { code: "unsupported" as RecorderError });
    let mic: MediaStream;
    try {
      mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    } catch (error) {
      const name = (error as DOMException).name;
      const code: RecorderError = name === "NotAllowedError" || name === "SecurityError" ? "permission_denied" : name === "NotFoundError" ? "no_device" : name === "NotReadableError" ? "in_use" : "unknown";
      throw Object.assign(new Error(code), { code });
    }
    this.streams.push(mic);
    const ctx = new AudioContext();
    this.ctx = ctx;
    const merger = ctx.createGain();
    ctx.createMediaStreamSource(mic).connect(merger);

    if (options.includeTabAudio && navigator.mediaDevices.getDisplayMedia) {
      // Browser meetings: the user picks the tab and ticks "share tab audio".
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      display.getVideoTracks().forEach((t) => t.stop());
      if (display.getAudioTracks().length) {
        this.streams.push(display);
        ctx.createMediaStreamSource(display).connect(merger);
      }
    }

    const node = ctx.createScriptProcessor(4096, 1, 1);
    this.node = node;
    node.onaudioprocess = (event) => {
      const input = event.inputBuffer.getChannelData(0);
      const samples = downsample(new Float32Array(input), ctx.sampleRate);
      this.buffer.push(samples);
      this.total += samples.length;
      this.onLevel?.(rms(input));
    };
    merger.connect(node);
    const sink = ctx.createGain();
    sink.gain.value = 0;
    node.connect(sink).connect(ctx.destination);
  }

  /** Samples since the previous take (and the offset where they begin). */
  take() {
    const samples = concat(this.buffer);
    const offsetMs = Math.round((this.taken / TARGET_RATE) * 1000);
    this.buffer = [];
    this.taken += samples.length;
    return { samples, offsetMs };
  }

  async stop() {
    this.node?.disconnect();
    this.streams.forEach((s) => s.getTracks().forEach((t) => t.stop()));
    this.streams = [];
    await this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    return this.take();
  }
}
