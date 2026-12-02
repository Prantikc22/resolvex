"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { formatTimestamp } from "@/lib/text/chunk";

export type Citation = { ref: number; captureId: string; title: string; kind: string; occurredAt: string; startMs: number | null; excerpt: string; memoryId: string | null; confirmed: boolean | null };

function inline(text: string, citations: Citation[]): ReactNode[] {
  const parts = text.split(/(\[\d{1,2}\]|\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    const ref = /^\[(\d{1,2})\]$/.exec(part);
    if (ref) {
      const c = citations.find((x) => x.ref === Number(ref[1]));
      if (!c) return <Fragment key={i} />;
      return (
        <Link
          key={i}
          href={`/app/memory/${c.captureId}${c.startMs != null ? `#t-${c.startMs}` : ""}`}
          title={`${c.title}${c.startMs != null ? ` · ${formatTimestamp(c.startMs)}` : ""}`}
          className="mono mx-0.5 inline-flex h-[18px] min-w-[18px] -translate-y-px items-center justify-center rounded bg-ink px-1 align-middle text-[10.5px] text-paper hover:bg-signal hover:text-white"
        >
          {c.ref}
        </Link>
      );
    }
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("`")) return <code key={i} className="code rounded bg-paper-2 px-1 text-[0.88em]">{part.slice(1, -1)}</code>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Renders assistant text (paragraphs, bullets, inline citations). */
export function Answer({ text, citations = [] }: { text: string; citations?: Citation[] }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="prose-rx text-[15px] leading-relaxed">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*([-*•]|\d+\.)\s+/, ""), citations)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {inline(l, citations)}
                {j < lines.length - 1 && <br />}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

export function Sources({ citations }: { citations: Citation[] }) {
  if (!citations.length) return null;
  return (
    <div className="mt-4 space-y-1.5 border-t border-line-2 pt-3">
      {citations.map((c) => (
        <Link key={c.ref} href={`/app/memory/${c.captureId}${c.startMs != null ? `#t-${c.startMs}` : ""}`} className="flex gap-2.5 rounded-lg px-2 py-1.5 text-[12.5px] transition-colors hover:bg-paper">
          <span className="mono mt-px inline-flex size-[18px] shrink-0 items-center justify-center rounded bg-ink text-[10.5px] text-paper">{c.ref}</span>
          <span className="min-w-0">
            <span className="font-medium">{c.title}</span>
            <span className="text-muted">
              {" · "}
              {new Date(c.occurredAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              {c.startMs != null ? ` · ${formatTimestamp(c.startMs)}` : ""}
              {c.memoryId && c.confirmed === false ? " · suggested, unconfirmed" : ""}
            </span>
            <span className="mt-0.5 line-clamp-2 block text-muted">{c.excerpt}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
