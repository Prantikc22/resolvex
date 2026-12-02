import { Check, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ActionState = "proposed" | "approved" | "executing" | "completed" | "failed" | "draft" | "cancelled";

const styles: Record<ActionState, string> = {
  proposed: "border-line text-ink-2 bg-transparent",
  draft: "border-line text-ink-2 bg-white",
  approved: "border-ink bg-ink text-paper",
  executing: "border-amber/40 bg-white text-amber",
  completed: "border-forest bg-forest text-paper",
  failed: "border-brick bg-white text-brick",
  cancelled: "border-line text-faint line-through",
};

const labels: Record<ActionState, string> = {
  proposed: "Needs approval",
  draft: "Draft · not sent",
  approved: "Approved",
  executing: "Running",
  completed: "Done",
  failed: "Failed",
  cancelled: "Cancelled",
};

export function StatusPill({ state, label, className }: { state: ActionState; label?: string; className?: string }) {
  return (
    <span className={cn("mono inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[11px] whitespace-nowrap transition-colors duration-300", styles[state], className)}>
      {state === "executing" && <Loader2 className="size-3 animate-spin" />}
      {state === "completed" && <Check className="size-3" />}
      {state === "failed" && <X className="size-3" />}
      {label ?? labels[state]}
    </span>
  );
}
