"use client";

import type { ComponentType } from "react";
import { InboxCloserGlyph } from "@/components/brand/InboxCloserIcon";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import {
  AudioLines,
  Bell,
  BookOpen,
  CalendarCheck2,
  Waypoints,
  CheckSquare,
  CircleDot,
  CreditCard,
  Home,
  LogOut,
  MessageSquare,
  Plug,
  Settings,
  Users,
} from "lucide-react";
import { LogoMark } from "@/components/brand/Logo";
import { CommandBar } from "@/components/app/CommandBar";
import { api, useApi } from "@/lib/client/api";
import { createClient } from "@/lib/supabase/client";
import { metricLabels, type Metric } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { drain, onQueueChange } from "@/lib/client/upload-queue";
import { useStoreApp } from "@/lib/client/useStoreApp";
import { enablePush, markPushPrompted, registerServiceWorker, shouldPromptForPush, showLocalNotification } from "@/lib/client/push";
import { SELF_HOSTED } from "@/lib/self-host";

export type Me = {
  user: { id: string; email: string | null; name: string | null; timezone: string };
  workspace: { id: string; role: string; plan: "free" | "pro" | "lifetime" };
  workspaces: { id: string; name: string; kind: string; plan: string; role: string }[];
  preferences: Record<string, unknown>;
  onboarding: Record<string, unknown>;
  usage: { plan: string; periodStart: string; metrics: { metric: Metric; used: number; limit: number }[] };
};

const MeContext = createContext<{ me: Me | null; reload: () => Promise<void> }>({ me: null, reload: async () => undefined });
export const useMe = () => useContext(MeContext);

const NAV = [
  { href: "/app", label: "Today", icon: Home, exact: true },
  { href: "/app/ask", label: "Ask", icon: MessageSquare },
  { href: "/app/record", label: "Record", icon: CircleDot },
  { href: "/app/dictate", label: "Dictate & paste", icon: AudioLines },
  { href: "/app/memory", label: "Memory", icon: BookOpen },
  { href: "/app/tasks", label: "Tasks & actions", icon: CheckSquare },
  { href: "/app/inbox-closer", label: "Inbox Closer", icon: InboxCloserGlyph },
  { href: "/app/booked", label: "Booked", icon: CalendarCheck2 },
  { href: "/app/linked", label: "Linked", icon: Waypoints },
  { href: "/app/people", label: "People & projects", icon: Users },
];

const NAV_SECONDARY = [
  { href: "/app/integrations", label: "Integrations", icon: Plug },
  ...(SELF_HOSTED ? [] : [{ href: "/app/billing", label: "Plan & usage", icon: CreditCard }]),
  { href: "/app/settings", label: "Settings", icon: Settings },
];

function useReminderPolling(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    const poll = async () => {
      if (document.hidden) return;
      try {
        const { due } = await api<{ due: { id: string; title: string }[] }>("/api/reminders/due", { method: "POST" });
        for (const reminder of due) {
          toast(reminder.title, { description: "Reminder", icon: <Bell className="size-4" />, duration: 15_000 });
          void showLocalNotification("ResolveX reminder", reminder.title, `reminder-${reminder.id}`);
        }
      } catch {
        /* offline; next tick */
      }
    };
    const id = window.setInterval(() => !stopped && poll(), 60_000);
    void poll();
    return () => {
      stopped = true;
      window.clearInterval(id);
    };
  }, [enabled]);
}

/**
 * Registers the service worker that receives reminder pushes, shows an in-app
 * toast when a push arrives while ResolveX is open, and — once — offers to
 * turn push on after the person's first reminder exists.
 */
function usePushReminders(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    void registerServiceWorker();
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; body?: string } | null;
      if (data?.type === "resolvex:push" && data.body) toast(data.body, { description: "Reminder", icon: <Bell className="size-4" />, duration: 15_000 });
    };
    navigator.serviceWorker?.addEventListener("message", onMessage);

    let busy = false;
    const maybePrompt = async () => {
      if (busy || !shouldPromptForPush()) return;
      busy = true;
      try {
        const { reminders } = await api<{ reminders: unknown[] }>("/api/reminders?status=scheduled");
        if (!reminders.length || !shouldPromptForPush()) return;
        markPushPrompted();
        toast("Get reminders on this device?", {
          description: "ResolveX can notify you when a reminder is due, even when the app is closed.",
          icon: <Bell className="size-4" />,
          duration: 30_000,
          action: {
            label: "Turn on",
            onClick: async () => {
              const result = await enablePush();
              if (result === "enabled") toast("Reminder notifications are on");
              else if (result === "denied") toast("Notifications are blocked. You can allow them in your browser or phone settings.");
            },
          },
        });
      } catch {
        /* try again on the next change */
      } finally {
        busy = false;
      }
    };
    void maybePrompt();
    window.addEventListener("rx:reminders-changed", maybePrompt);
    return () => {
      navigator.serviceWorker?.removeEventListener("message", onMessage);
      window.removeEventListener("rx:reminders-changed", maybePrompt);
    };
  }, [enabled]);
}

function UploadIndicator() {
  const [state, setState] = useState({ pending: 0, error: null as string | null });
  useEffect(() => {
    const off = onQueueChange(setState);
    void drain();
    return () => {
      off();
    };
  }, []);
  if (!state.pending) return null;
  return (
    <div className="mx-3 mb-3 rounded-xl border border-amber-wash bg-amber-wash/60 px-3 py-2 text-[12px] text-amber">
      Uploading {state.pending} recording piece{state.pending === 1 ? "" : "s"}…{state.error && <span className="mt-0.5 block text-[11.5px]">{state.error}</span>}
    </div>
  );
}

function UsageMini({ me }: { me: Me }) {
  const storeApp = useStoreApp();
  const voice = me.usage.metrics.find((m) => m.metric === "voice_seconds");
  const ai = me.usage.metrics.find((m) => m.metric === "ai_requests");
  return (
    <Link href="/app/billing" className="mx-3 mb-3 block rounded-xl border border-line px-3 py-3 transition-colors hover:border-ink">
      <div className="flex items-center justify-between">
        <span className="text-[12.5px] font-medium">{me.workspace.plan === "pro" ? "Pro" : me.workspace.plan === "lifetime" ? "Founding Lifetime" : "Free plan"}</span>
        {me.workspace.plan === "free" && !storeApp && <span className="mono text-[11px] text-signal-ink">Upgrade</span>}
      </div>
      {[voice, ai].filter(Boolean).map((m) => {
        const pct = Math.min(100, (m!.used / Math.max(1, m!.limit)) * 100);
        return (
          <div key={m!.metric} className="mt-2.5">
            <div className="flex justify-between text-[11px] text-muted">
              <span>{metricLabels[m!.metric].label}</span>
              <span className="mono">
                {m!.metric === "voice_seconds" ? `${Math.floor(m!.used / 60)}/${Math.floor(m!.limit / 60)} min` : `${m!.used}/${m!.limit}`}
              </span>
            </div>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-paper-2">
              <div className={cn("h-full rounded-full", pct > 85 ? "bg-signal" : "bg-ink")} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me, reload } = useApi<Me>("/api/me");
  useReminderPolling(Boolean(me));
  usePushReminders(Boolean(me));

  useEffect(() => {
    if (me && !me.onboarding?.completed && !pathname.startsWith("/app/settings")) router.replace("/onboarding");
  }, [me, pathname, router]);

  const signOut = useCallback(async () => {
    await createClient().auth.signOut();
// eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload clears all signed-in state
    window.location.assign("/");
  }, []);

  const isActive = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <MeContext.Provider value={{ me, reload }}>
      <div className="flex min-h-dvh">
        <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r border-line bg-paper md:flex">
          <Link href="/app" className="flex items-center gap-2 px-5 pt-5 pb-6">
            <LogoMark className="size-8" />
            <span className="text-[21px] font-semibold tracking-[-0.05em]">resolvex</span>
          </Link>
          <button onClick={() => window.dispatchEvent(new Event("rx:command"))} className="mx-3 mb-4 flex items-center justify-between rounded-xl border border-line bg-card px-3 py-2 text-[13px] text-muted transition-colors hover:border-ink hover:text-ink">
            Search or ask…
            <span className="keycap">⌘K</span>
          </button>
          <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 quiet-scroll" aria-label="Workspace">
            {NAV.map((item) => (
              <NavLink key={item.href} {...item} active={isActive(item.href, item.exact)} />
            ))}
            <div className="my-3 border-t border-line-2" />
            {NAV_SECONDARY.map((item) => (
              <NavLink key={item.href} {...item} active={isActive(item.href)} />
            ))}
          </nav>
          <UploadIndicator />
          {me && !SELF_HOSTED && <UsageMini me={me} />}
          <div className="flex items-center justify-between border-t border-line px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium">{me?.user.name ?? "…"}</p>
              <p className="truncate text-[11.5px] text-muted">{me?.user.email}</p>
            </div>
            <button onClick={signOut} className="grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-paper-2 hover:text-ink" aria-label="Sign out" title="Sign out">
              <LogOut className="size-4" />
            </button>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper/90 px-4 backdrop-blur md:hidden">
            <Link href="/app" className="flex items-center gap-2">
              <LogoMark className="size-7" />
              <span className="text-[19px] font-semibold tracking-[-0.05em]">resolvex</span>
            </Link>
            <Link href="/app/settings" aria-label="Settings" className="grid size-9 place-items-center rounded-full">
              <Settings className="size-5" />
            </Link>
          </header>
          <AnimatePresence mode="wait">
            <motion.main
              key={pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-6 pb-28 md:px-10 md:pt-10 md:pb-16"
            >
              {children}
            </motion.main>
          </AnimatePresence>
        </div>

        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="Workspace">
          {[NAV[0], NAV[1], NAV[2], NAV[4], NAV[5]].map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-medium", active ? "text-signal-ink" : "text-muted")}>
                {item.href === "/app/record" ? (
                  <span className={cn("-mt-5 grid size-12 place-items-center rounded-full bg-brick text-white shadow-[0_10px_24px_-8px_rgba(178,58,34,0.7)] ring-4 ring-paper transition-transform active:scale-90", active && "scale-105")}>
                    <span className="size-4 rounded-full bg-white" />
                  </span>
                ) : (
                  <span className="relative grid h-7 w-12 place-items-center">
                    {active && <motion.span layoutId="tab-active" className="absolute inset-0 rounded-full bg-signal-wash" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
                    <Icon className="relative size-5" strokeWidth={active ? 2.2 : 1.8} />
                  </span>
                )}
                {item.label.split(" ")[0]}
              </Link>
            );
          })}
        </nav>
      </div>
      <CommandBar />
    </MeContext.Provider>
  );
}

function NavLink({ href, label, icon: Icon, active }: { href: string; label: string; icon: ComponentType<{ className?: string; strokeWidth?: number | string }>; active: boolean }) {
  return (
    <Link href={href} className={cn("relative flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] transition-colors", active ? "font-medium text-signal-ink" : "text-ink-2 hover:bg-paper-2 hover:text-ink")}>
      {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-xl bg-signal-wash" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
      <Icon className={cn("relative size-[18px]", href === "/app/record" && "text-signal")} strokeWidth={1.8} />
      <span className="relative">{label}</span>
    </Link>
  );
}
