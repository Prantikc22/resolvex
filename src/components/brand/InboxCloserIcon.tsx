import { cn } from "@/lib/utils";

/** Inbox Closer's app icon: an envelope whose flap is a tick. */
export function InboxCloserIcon({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/inbox-closer/icon.svg" alt="" width={64} height={64} className={cn("shrink-0", className)} />;
}

/** The same mark as a one-colour line icon, for menus. */
export function InboxCloserGlyph({ className, strokeWidth = 2 }: { className?: string; strokeWidth?: number | string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 7H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="m6.500 10.500 5 4.500L21 4.500" />
    </svg>
  );
}
