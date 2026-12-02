import * as chrono from "chrono-node";

/**
 * Local, deterministic date parsing in the user's time zone. Models are bad at
 * calendar arithmetic, so we let them say "Friday 10am" and resolve it here.
 */

/** Offset of `timeZone` from UTC, in minutes, at the given instant. */
export function timeZoneOffsetMinutes(timeZone: string, at: Date) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(at);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
    const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
    return Math.round((asUtc - at.getTime()) / 60_000);
  } catch {
    return 0;
  }
}

/** Converts a wall-clock time in `timeZone` to a UTC Date. */
export function zonedTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
) {
  const guess = new Date(Date.UTC(year, month - 1, day, hour, minute));
  const offset = timeZoneOffsetMinutes(timeZone, guess);
  const first = new Date(guess.getTime() - offset * 60_000);
  // Re-check across DST boundaries.
  const second = timeZoneOffsetMinutes(timeZone, first);
  return second === offset ? first : new Date(guess.getTime() - second * 60_000);
}

export type ParsedWhen = {
  date: Date;
  hasTime: boolean;
  text: string;
  index: number;
};

export function parseWhen(
  text: string,
  options: { timeZone?: string; now?: Date; defaultHour?: number } = {},
): ParsedWhen | null {
  const timeZone = options.timeZone || "UTC";
  const now = options.now ?? new Date();
  const results = chrono.parse(
    text,
    { instant: now, timezone: timeZoneOffsetMinutes(timeZone, now) },
    { forwardDate: true },
  );
  const result = results[0];
  if (!result) return null;
  const start = result.start;
  const hasTime = start.isCertain("hour");
  const date = zonedTimeToUtc(
    start.get("year") ?? now.getUTCFullYear(),
    start.get("month") ?? 1,
    start.get("day") ?? 1,
    hasTime ? (start.get("hour") ?? 9) : (options.defaultHour ?? 9),
    hasTime ? (start.get("minute") ?? 0) : 0,
    timeZone,
  );
  return { date, hasTime, text: result.text, index: result.index };
}

/** Removes the date phrase from a sentence: "call Sam on Friday" → "call Sam". */
export function stripWhen(text: string, parsed: ParsedWhen | null) {
  if (!parsed) return text.trim();
  const before = text.slice(0, parsed.index).replace(/\s+(on|by|at|this|next|before)\s*$/i, "");
  const after = text.slice(parsed.index + parsed.text.length);
  return `${before}${after}`.replace(/\s{2,}/g, " ").replace(/\s+([.,!?])/g, "$1").trim();
}

export function formatInZone(date: Date | string, timeZone: string, withTime = true) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(typeof date === "string" ? new Date(date) : date);
}
