"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { FileText, Mail, Bell } from "lucide-react";
import { StatusPill, type ActionState } from "@/components/marketing/demos/StatusPill";

type Frame = { summary: ActionState; email: ActionState; emailLabel?: string; reminder: ActionState; click?: "email" | "reminder" };

const FRAMES: Frame[] = [
  { summary: "proposed", email: "proposed", reminder: "proposed" },
  { summary: "completed", email: "draft", reminder: "proposed" },
  { summary: "completed", email: "draft", reminder: "proposed", click: "reminder" },
  { summary: "completed", email: "draft", reminder: "approved" },
  { summary: "completed", email: "draft", reminder: "completed" },
  { summary: "completed", email: "draft", reminder: "completed", click: "email" },
  { summary: "completed", email: "approved", reminder: "completed" },
  { summary: "completed", email: "executing", emailLabel: "Sending via Gmail", reminder: "completed" },
  { summary: "completed", email: "completed", emailLabel: "Sent", reminder: "completed" },
];

export function ActDemo({ active }: { active: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active) return;
    const ids = [window.setTimeout(() => setI(0), 0), ...FRAMES.map((_, n) => window.setTimeout(() => setI(n), 300 + n * 800))];
    return () => ids.forEach(clearTimeout);
  }, [active]);
  const f = FRAMES[i];

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="rounded-2xl border border-ink bg-ink px-5 py-4 text-paper">
        <p className="label !text-[#8592ab]">You said</p>
        <p className="serif mt-1.5 text-[19px] leading-snug italic">“Summarise today&apos;s Northwind call, draft a follow-up to Dana and remind me to call her Friday.”</p>
      </div>
      <div className="rounded-2xl border border-line bg-card">
        <div className="flex items-center justify-between border-b border-line-2 px-5 py-3">
          <p className="text-[13px] text-muted">
            Evidence: <span className="text-ink">Northwind weekly</span> · today, 12:00
          </p>
          <span className="mono text-[11px] text-muted">3 steps</span>
        </div>
        <ul className="divide-y divide-line-2">
          <li className="flex items-center gap-3 px-5 py-3.5">
            <FileText className="size-4 text-muted" />
            <span className="flex-1 text-[14px]">Meeting summary</span>
            <StatusPill state={f.summary} label={f.summary === "completed" ? "Ready" : "Preparing"} />
          </li>
          <li className="px-5 py-3.5">
            <div className="flex items-center gap-3">
              <Mail className="size-4 text-muted" />
              <span className="flex-1 text-[14px]">Email to Dana Ruiz — “Friday launch + pricing”</span>
              <StatusPill state={f.email} label={f.emailLabel} />
            </div>
            <div className="mt-2.5 ml-7 flex items-center gap-2">
              <motion.span animate={{ scale: f.click === "email" ? 0.94 : 1 }} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[12px] text-paper">
                <Image src="/logos/gmail.svg" alt="" width={14} height={14} /> Approve & send
              </motion.span>
              <span className="rounded-full border border-line px-3 py-1.5 text-[12px] text-ink-2">Edit</span>
            </div>
          </li>
          <li className="flex items-center gap-3 px-5 py-3.5">
            <Bell className="size-4 text-muted" />
            <span className="flex-1 text-[14px]">
              Call Dana <span className="mono text-[12px] text-muted">· Fri, 9:00 AM</span>
            </span>
            <motion.span animate={{ scale: f.click === "reminder" ? 0.94 : 1 }}>
              <StatusPill state={f.reminder} label={f.reminder === "completed" ? "Created" : undefined} />
            </motion.span>
          </li>
        </ul>
      </div>
      <p className="mono px-1 text-[11px] leading-relaxed text-muted">A draft is not a sent email. A suggestion is not a reminder. Nothing leaves ResolveX until you approve it — and every result is recorded, including failures.</p>
    </div>
  );
}
