/**
 * Decides when a live recording should send what it has heard: as soon as the
 * speaker pauses, instead of on a fixed clock. Pure logic, shared by the web
 * recorder and the desktop audio engine.
 */
export class PauseCutter {
  private seconds = 0;
  private voiced = 0;
  private quiet = 0;
  private floor = 0.003;
  private lead = 0;
  private heard = false;

  constructor(private options: { minSeconds: number; maxSeconds: number }) {}

  /** Feed one audio frame. True when the piece collected so far should be sent. */
  push(frame: Float32Array, sampleRate: number) {
    if (!frame.length) return false;
    let sum = 0;
    for (let i = 0; i < frame.length; i += 1) sum += frame[i] * frame[i];
    const rms = Math.sqrt(sum / frame.length);
    const dt = frame.length / sampleRate;
    this.seconds += dt;
    // Follow the room's background noise: down quickly, up slowly.
    this.floor += (rms - this.floor) * (rms < this.floor ? 0.2 : Math.min(1, dt * 0.02));
    // Anything above the room itself counts as heard, even faint or distant speech.
    if (rms > Math.max(0.002, this.floor * 1.5)) this.heard = true;
    if (!this.heard) this.lead += dt;
    const speechLevel = Math.min(0.02, Math.max(0.006, this.floor * 3));
    if (rms > speechLevel) {
      this.voiced += dt;
      this.quiet = 0;
    } else this.quiet += dt;

    if (this.seconds >= this.options.maxSeconds) return true;
    if (this.seconds < this.options.minSeconds || this.voiced < 0.3) return false;
    // After a few seconds of talking (not waiting), a breath is enough.
    return this.quiet >= (this.voiced >= 6 ? 0.35 : 0.7);
  }

  /** Nothing but the empty room: there is nothing to transcribe or bill. */
  get silent() {
    return !this.heard;
  }

  /** Seconds of empty room at the start that needn't be sent, minus a safety margin. */
  get leadSeconds() {
    return Math.max(0, this.lead - 0.4);
  }

  /**
   * Seconds at the end that belong to the next piece. Cutting in the middle of
   * the pause means a word starting right at the cut is never clipped.
   */
  get carrySeconds() {
    return Math.min(this.quiet / 2, 0.5);
  }

  reset() {
    this.seconds = 0;
    this.voiced = 0;
    this.quiet = 0;
    this.lead = 0;
    this.heard = false;
  }
}

export const MAX_PIECE_SECONDS = 45;
/** Shortest piece worth sending while live help is on. On-device models cost the same for 8s as for 3s. */
export const livePieceSeconds = (onDevice: boolean) => (onDevice ? 8 : 4);

/**
 * Runs the live coach right after new words arrive. One request at a time, and
 * a short rest after each suggestion so cards don't pile up mid-conversation.
 * `run` resolves true when it showed something.
 */
export function createCoachTrigger(run: () => Promise<boolean>, restMs = 15_000) {
  let busy = false;
  let again = false;
  let stopped = false;
  let restUntil = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const poke = async () => {
    if (stopped) return;
    if (busy) {
      again = true;
      return;
    }
    const wait = restUntil - Date.now();
    if (wait > 0) {
      clearTimeout(timer);
      timer = setTimeout(() => void poke(), wait);
      return;
    }
    busy = true;
    again = false;
    try {
      if (await run()) restUntil = Date.now() + restMs;
    } catch {
      /* limits or offline: stay quiet during a call */
    } finally {
      busy = false;
    }
    if (again) void poke();
  };
  return {
    poke: () => void poke(),
    stop: () => {
      stopped = true;
      clearTimeout(timer);
    },
  };
}
