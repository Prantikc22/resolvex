"use client";

import { concat, downsample, level as rms, TARGET_RATE } from "@/lib/client/wav";
import { MAX_PIECE_SECONDS, PauseCutter } from "@/lib/text/live-pieces";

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

export type RecordedPiece = { channel: "mic" | "system" | "mixed"; samples: Float32Array; offsetMs: number };
type Channel = { name: "mic" | "system"; buffer: Float32Array[]; total: number; taken: number; cutter: PauseCutter };

/**
 * Captures microphone (and optionally tab) audio as 16 kHz mono samples.
 * Short recordings are taken whole with stop(); long ones set onPiece and get
 * each channel in pieces, cut where the speaker pauses.
 */
export class Recorder {
  private ctx: AudioContext | null = null;
  private streams: MediaStream[] = [];
  private nodes: ScriptProcessorNode[] = [];
  private channels: Channel[] = [];
  onLevel?: (value: number) => void;
  onPiece?: (piece: RecordedPiece) => void;

  get seconds() {
    return (this.channels[0]?.total ?? 0) / TARGET_RATE;
  }

  async start(options: { includeTabAudio?: boolean; minPieceSeconds?: number } = {}) {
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
    const minSeconds = options.minPieceSeconds ?? MAX_PIECE_SECONDS;
    this.collect(ctx, mic, "mic", minSeconds);

    if (options.includeTabAudio && navigator.mediaDevices.getDisplayMedia) {
      // Browser meetings: the user picks the tab and ticks "share tab audio".
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      display.getVideoTracks().forEach((t) => t.stop());
      if (display.getAudioTracks().length) {
        this.streams.push(display);
        // Kept apart from the microphone, so we know who said what.
        this.collect(ctx, display, "system", minSeconds);
      }
    }
  }

  private collect(ctx: AudioContext, stream: MediaStream, name: Channel["name"], minSeconds: number) {
    const channel: Channel = { name, buffer: [], total: 0, taken: 0, cutter: new PauseCutter({ minSeconds, maxSeconds: MAX_PIECE_SECONDS }) };
    this.channels.push(channel);
    const node = ctx.createScriptProcessor(4096, 1, 1);
    this.nodes.push(node);
    node.onaudioprocess = (event) => {
      const input = event.inputBuffer.getChannelData(0);
      const samples = downsample(new Float32Array(input), ctx.sampleRate);
      channel.buffer.push(samples);
      channel.total += samples.length;
      if (name === "mic") this.onLevel?.(rms(input));
      if (this.onPiece && channel.cutter.push(samples, TARGET_RATE)) this.emit(channel, true);
    };
    ctx.createMediaStreamSource(stream).connect(node);
    const sink = ctx.createGain();
    sink.gain.value = 0;
    node.connect(sink).connect(ctx.destination);
  }

  private takeFrom(channel: Channel, carrySeconds = 0, leadSeconds = 0) {
    const all = concat(channel.buffer);
    const samples = all.slice(0, all.length - Math.round(carrySeconds * TARGET_RATE));
    const lead = Math.min(samples.length, Math.round(leadSeconds * TARGET_RATE));
    const offsetMs = Math.round(((channel.taken + lead) / TARGET_RATE) * 1000);
    channel.buffer = samples.length < all.length ? [all.slice(samples.length)] : [];
    channel.taken += samples.length;
    return { samples: lead ? samples.slice(lead) : samples, offsetMs };
  }

  private emit(channel: Channel, atPause = false) {
    const silent = channel.cutter.silent;
    const piece = this.takeFrom(channel, atPause ? channel.cutter.carrySeconds : 0, channel.cutter.leadSeconds);
    channel.cutter.reset();
    if (!silent && piece.samples.length) this.onPiece?.({ ...piece, channel: this.channels.length > 1 ? channel.name : "mixed" });
  }

  /** Sends whatever has been heard so far, without waiting for a pause. */
  flush() {
    this.channels.forEach((c) => this.emit(c));
  }

  /** Stops, sending the last pieces to onPiece, or returning all samples when it isn't set. */
  async stop() {
    this.nodes.forEach((n) => n.disconnect());
    this.nodes = [];
    this.streams.forEach((s) => s.getTracks().forEach((t) => t.stop()));
    this.streams = [];
    await this.ctx?.close().catch(() => undefined);
    this.ctx = null;
    if (this.onPiece) this.flush();
    return this.channels[0] ? this.takeFrom(this.channels[0]) : { samples: new Float32Array(), offsetMs: 0 };
  }
}
