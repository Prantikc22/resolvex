"use client";

import { AnimatePresence, motion } from "motion/react";
import { Loader2, X } from "lucide-react";
import { forwardRef, useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "signal" | "danger";

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: "sm" | "md" | "lg"; loading?: boolean }>(
  function Button({ variant = "primary", size = "md", loading, className, children, disabled, ...props }, ref) {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
          size === "sm" && "h-8 px-3 text-[13px]",
          size === "md" && "h-10 px-4 text-[14px]",
          size === "lg" && "h-12 px-6 text-[15px]",
          variant === "primary" && "bg-ink text-paper hover:bg-ink-2",
          variant === "secondary" && "border border-line bg-card text-ink hover:border-ink",
          variant === "ghost" && "text-ink-2 hover:bg-paper-2 hover:text-ink",
          variant === "signal" && "bg-signal text-white hover:brightness-105",
          variant === "danger" && "border border-brick-wash bg-brick-wash text-brick hover:border-brick",
          className,
        )}
        {...props}
      >
        {loading && <Loader2 className="size-4 animate-spin" />}
        {children}
      </button>
    );
  },
);

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn("h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[15px] transition-colors outline-none placeholder:text-faint focus:border-ink", className)}
      {...props}
    />
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn("w-full resize-none rounded-xl border border-line bg-card px-3.5 py-3 text-[15px] leading-relaxed transition-colors outline-none placeholder:text-faint focus:border-ink", className)}
      {...props}
    />
  );
});

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-ink-2">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12.5px] text-muted">{hint}</span>}
    </label>
  );
}

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "signal" | "moss" | "amber" | "brick" | "ink"; className?: string }) {
  return (
    <span
      className={cn(
        "mono inline-flex h-[22px] items-center gap-1 rounded-full px-2 text-[11px] whitespace-nowrap",
        tone === "neutral" && "bg-paper-2 text-ink-2",
        tone === "signal" && "bg-signal-wash text-signal-ink",
        tone === "moss" && "bg-moss-wash text-moss",
        tone === "amber" && "bg-amber-wash text-amber",
        tone === "brick" && "bg-brick-wash text-brick",
        tone === "ink" && "bg-ink text-paper",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-line bg-card", className)}>{children}</div>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-paper-2", className)} />;
}

export function Empty({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      {icon && <div className="mb-4 text-muted">{icon}</div>}
      <p className="text-[16px] font-medium">{title}</p>
      {body && <p className="mt-1.5 max-w-sm text-[14px] leading-relaxed text-muted">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-brick-wash bg-brick-wash/50 px-4 py-3 text-[14px] text-brick">
      <span>{message}</span>
      {onRetry && (
        <button onClick={onRetry} className="shrink-0 underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  );
}

export function PageHeader({ title, eyebrow, actions, children }: { title: ReactNode; eyebrow?: string; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow && <p className="label mb-2">{eyebrow}</p>}
        <h1 className="text-[30px] font-semibold tracking-[-0.035em] md:text-[36px]">{title}</h1>
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Dialog({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: 30, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className={cn("relative max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl border border-line bg-paper p-6 shadow-2xl sm:rounded-3xl", wide ? "sm:max-w-2xl" : "sm:max-w-md")}
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[19px] font-semibold tracking-[-0.02em]">{title}</h2>
              <button onClick={onClose} className="grid size-8 place-items-center rounded-full hover:bg-paper-2" aria-label="Close">
                <X className="size-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { value: T; label: ReactNode; count?: number }[] }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist">
      {items.map((item) => (
        <button
          key={item.value}
          role="tab"
          aria-selected={value === item.value}
          onClick={() => onChange(item.value)}
          className={cn("relative -mb-px flex items-center gap-2 px-3 py-2.5 text-[14px] whitespace-nowrap transition-colors", value === item.value ? "text-ink" : "text-muted hover:text-ink")}
        >
          {item.label}
          {item.count !== undefined && item.count > 0 && <span className="mono text-[11px] text-muted">{item.count}</span>}
          {value === item.value && <motion.span layoutId="tab-underline" className="absolute inset-x-2 -bottom-px h-[2px] bg-ink" />}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-start justify-between gap-6 py-4 text-left">
      <span>
        <span className="block text-[15px] font-medium">{label}</span>
        {description && <span className="mt-0.5 block text-[13.5px] leading-relaxed text-muted">{description}</span>}
      </span>
      <span className={cn("relative mt-0.5 h-6 w-10 shrink-0 rounded-full transition-colors", checked ? "bg-ink" : "bg-line")}>
        <motion.span layout className={cn("absolute top-1 size-4 rounded-full bg-paper", checked ? "right-1" : "left-1")} transition={{ type: "spring", stiffness: 500, damping: 35 }} />
      </span>
    </button>
  );
}
