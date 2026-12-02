import "server-only";
import { executeTool } from "@/lib/integrations/composio";
import { HttpError } from "@/lib/server/http";
import type { RequestContext } from "@/lib/server/context";
import type { Segment } from "@/lib/text/chunk";

/**
 * Imports existing cloud transcripts from Zoom and Google Meet through the
 * user's own connected account. Nothing joins the call; this only reads
 * transcripts the meeting platform already produced.
 */
export type RemoteMeeting = {
  provider: "zoom" | "googlemeet";
  id: string;
  title: string;
  startedAt: string | null;
  durationMinutes: number | null;
  hasTranscript: boolean;
};

type Ctx = Pick<RequestContext, "workspaceId" | "userId">;

function pick<T = unknown>(data: unknown, ...keys: string[]): T | undefined {
  let current: unknown = data;
  for (const key of keys) {
    if (!current || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current as T;
}

/** Composio wraps provider payloads differently per tool; find the list. */
function findArray(data: unknown, key: string): Record<string, unknown>[] {
  if (!data || typeof data !== "object") return [];
  const direct = (data as Record<string, unknown>)[key];
  if (Array.isArray(direct)) return direct as Record<string, unknown>[];
  for (const value of Object.values(data as Record<string, unknown>)) {
    if (value && typeof value === "object") {
      const nested = findArray(value, key);
      if (nested.length) return nested;
    }
  }
  return [];
}

export async function listRemoteMeetings(ctx: Ctx, provider: RemoteMeeting["provider"]): Promise<RemoteMeeting[]> {
  if (provider === "zoom") {
    const to = new Date();
    const from = new Date(to.getTime() - 30 * 86_400_000);
    const data = await executeTool({
      ...ctx,
      toolkit: "zoom",
      tool: "ZOOM_LIST_ALL_RECORDINGS",
      arguments: { user_id: "me", from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10), page_size: 30 },
    });
    return findArray(data, "meetings").map((m) => {
      const files = (m.recording_files as { file_type?: string }[] | undefined) ?? [];
      return {
        provider,
        id: String(m.uuid ?? m.id),
        title: String(m.topic ?? "Zoom meeting"),
        startedAt: (m.start_time as string) ?? null,
        durationMinutes: typeof m.duration === "number" ? m.duration : null,
        hasTranscript: files.some((f) => f.file_type === "TRANSCRIPT"),
      };
    });
  }
  const data = await executeTool({ ...ctx, toolkit: "googlemeet", tool: "GOOGLEMEET_LIST_CONFERENCE_RECORDS", arguments: { page_size: 25 } });
  return findArray(data, "conferenceRecords")
    .concat(findArray(data, "conference_records"))
    .map((r) => {
      const start = (r.startTime ?? r.start_time) as string | undefined;
      const end = (r.endTime ?? r.end_time) as string | undefined;
      return {
        provider,
        id: String(r.name),
        title: `Google Meet${pick<string>(r, "space") ? ` · ${String(pick(r, "space")).replace("spaces/", "")}` : ""}`,
        startedAt: start ?? null,
        durationMinutes: start && end ? Math.round((Date.parse(end) - Date.parse(start)) / 60_000) : null,
        hasTranscript: true,
      };
    });
}

function parseVtt(vtt: string): Segment[] {
  const segments: Segment[] = [];
  const blocks = vtt.replace(/\r/g, "").split(/\n\n+/);
  for (const block of blocks) {
    const lines = block.split("\n").filter(Boolean);
    const timeLine = lines.find((l) => l.includes("-->"));
    if (!timeLine) continue;
    const [h, m, s] = timeLine.split("-->")[0].trim().split(":");
    const ms = h && m && s ? (Number(h) * 3600 + Number(m) * 60 + Number(s.replace(",", "."))) * 1000 : 0;
    const textLines = lines.slice(lines.indexOf(timeLine) + 1).join(" ");
    const speaker = /^([^:]{1,60}):\s/.exec(textLines);
    segments.push({ start_ms: Math.round(ms), speaker: speaker ? speaker[1] : null, text: speaker ? textLines.slice(speaker[0].length) : textLines });
  }
  return segments.filter((s) => s.text.trim());
}

async function findVtt(data: unknown): Promise<string | null> {
  const strings: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === "string") strings.push(value);
    else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  walk(data);
  const inline = strings.find((s) => s.includes("WEBVTT") || /-->\s*\d/.test(s));
  if (inline) return inline;
  const url = strings.find((s) => /^https:\/\//.test(s) && /(vtt|transcript|s3|download)/i.test(s));
  if (!url) return null;
  const response = await fetch(url);
  return response.ok ? response.text() : null;
}

export async function fetchRemoteTranscript(ctx: Ctx, provider: RemoteMeeting["provider"], id: string): Promise<{ segments: Segment[] }> {
  if (provider === "zoom") {
    const data = await executeTool({ ...ctx, toolkit: "zoom", tool: "ZOOM_GET_MEETING_TRANSCRIPT", arguments: { meeting_id: id } });
    const vtt = await findVtt(data);
    if (!vtt) throw new HttpError(404, "Zoom didn't return a transcript for this meeting. Cloud recording with audio transcripts must be enabled by the host.", "no_transcript");
    return { segments: parseVtt(vtt) };
  }
  const recordId = id.replace(/^conferenceRecords\//, "");
  const transcripts = findArray(await executeTool({ ...ctx, toolkit: "googlemeet", tool: "GOOGLEMEET_GET_TRANSCRIPTS_BY_CONFERENCE_RECORD_ID", arguments: { conference_record_id: recordId } }), "transcripts");
  const transcript = transcripts[0];
  if (!transcript?.name) throw new HttpError(404, "This Meet call has no transcript. Transcripts must be turned on in the meeting (Google Workspace).", "no_transcript");
  const transcriptId = String(transcript.name).split("/").pop()!;
  const participants = findArray(await executeTool({ ...ctx, toolkit: "googlemeet", tool: "GOOGLEMEET_LIST_PARTICIPANTS", arguments: { parent: `conferenceRecords/${recordId}`, page_size: 100 } }), "participants");
  const names = new Map(
    participants.map((p) => [String(p.name), String(pick(p, "signedinUser", "displayName") ?? pick(p, "anonymousUser", "displayName") ?? pick(p, "phoneUser", "displayName") ?? "Participant")]),
  );
  const entries: Record<string, unknown>[] = [];
  let pageToken: string | undefined;
  for (let page = 0; page < 20; page += 1) {
    const data = await executeTool({
      ...ctx,
      toolkit: "googlemeet",
      tool: "GOOGLEMEET_LIST_TRANSCRIPT_ENTRIES",
      arguments: { conference_record_id: recordId, transcript_id: transcriptId, page_size: 100, ...(pageToken ? { page_token: pageToken } : {}) },
    });
    entries.push(...findArray(data, "transcriptEntries"), ...findArray(data, "transcript_entries"));
    pageToken = (pick<string>(data, "nextPageToken") ?? pick<string>(data, "next_page_token")) || undefined;
    if (!pageToken) break;
  }
  const first = entries[0] ? Date.parse(String(entries[0].startTime ?? entries[0].start_time)) : 0;
  return {
    segments: entries
      .map((e) => ({
        start_ms: Math.max(0, Date.parse(String(e.startTime ?? e.start_time)) - first) || 0,
        speaker: names.get(String(e.participant)) ?? null,
        text: String(e.text ?? ""),
      }))
      .filter((s) => s.text.trim()),
  };
}
