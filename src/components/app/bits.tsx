"use client";

import { AudioLines, FileText, Mic, MonitorUp, NotebookPen, Upload, Users } from "lucide-react";
import { Badge } from "@/components/ui";

export const KIND_META: Record<string, { label: string; icon: typeof Mic; tone: string }> = {
  meeting: { label: "Meeting", icon: Users, tone: "bg-signal-wash text-signal-ink" },
  voice_note: { label: "Voice note", icon: Mic, tone: "bg-brick-wash text-brick" },
  note: { label: "Note", icon: NotebookPen, tone: "bg-amber-wash text-amber" },
  recording: { label: "Recording", icon: Upload, tone: "bg-signal-wash text-signal-ink" },
  document: { label: "Document", icon: FileText, tone: "bg-moss-wash text-moss" },
  screen: { label: "Screen", icon: MonitorUp, tone: "bg-paper-2 text-ink-2" },
  import: { label: "Import", icon: FileText, tone: "bg-moss-wash text-moss" },
  dictation: { label: "Dictation", icon: AudioLines, tone: "bg-signal-wash text-signal-ink" },
};

/** A coloured square with the capture type's icon, so kinds read at a glance. */
export function KindChip({ kind, size = "md" }: { kind: string; size?: "sm" | "md" }) {
  const meta = KIND_META[kind] ?? { icon: FileText, tone: "bg-paper-2 text-ink-2" };
  const Icon = meta.icon;
  return (
    <span className={`grid shrink-0 place-items-center ${meta.tone} ${size === "sm" ? "size-7 rounded-lg" : "size-10 rounded-xl"}`}>
      <Icon className={size === "sm" ? "size-3.5" : "size-[18px]"} strokeWidth={2} />
    </span>
  );
}

export function KindIcon({ kind, className = "size-4" }: { kind: string; className?: string }) {
  const Icon = KIND_META[kind]?.icon ?? FileText;
  return <Icon className={className} strokeWidth={1.8} />;
}

export function CaptureStatus({ status }: { status: string }) {
  if (status === "processing") return <Badge tone="amber">Processing</Badge>;
  if (status === "uploading") return <Badge tone="signal">Recording</Badge>;
  if (status === "failed") return <Badge tone="brick">Needs attention</Badge>;
  return null;
}

export function formatWhen(iso: string | null | undefined, timeZone?: string, withTime = true) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}),
  }).format(new Date(iso));
}

export function greeting(timeZone?: string) {
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date()));
  return hour < 5 ? "Working late" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}
