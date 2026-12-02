"use client";

import { AudioLines, FileText, Mic, MonitorUp, NotebookPen, Upload, Users } from "lucide-react";
import { Badge } from "@/components/ui";

export const KIND_META: Record<string, { label: string; icon: typeof Mic }> = {
  meeting: { label: "Meeting", icon: Users },
  voice_note: { label: "Voice note", icon: Mic },
  note: { label: "Note", icon: NotebookPen },
  recording: { label: "Recording", icon: Upload },
  document: { label: "Document", icon: FileText },
  screen: { label: "Screen", icon: MonitorUp },
  import: { label: "Import", icon: FileText },
  dictation: { label: "Dictation", icon: AudioLines },
};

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
