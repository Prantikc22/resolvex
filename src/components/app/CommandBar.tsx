"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, AudioLines, BookOpen, CheckSquare, CircleDot, CreditCard, FileUp, Home, MessageSquare, Mic, NotebookPen, Plug, Search, Settings, Users } from "lucide-react";
import { KindIcon } from "@/components/app/bits";
import { api } from "@/lib/client/api";
import { cn } from "@/lib/utils";

type Item = { id: string; label: string; hint?: string; icon: React.ReactNode; run: () => void; group: string };
type Result = { ref: number; captureId: string; title: string; kind: string; excerpt: string; startMs: number | null };

/** ⌘K: jump anywhere, capture anything, search everything, or ask. */
export function CommandBar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("rx:command", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("rx:command", onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open || q.trim().length < 3) return;
    const id = window.setTimeout(async () => {
      try {
        const data = await api<{ results: Result[] }>(`/api/memory/search?q=${encodeURIComponent(q)}`);
        setResults(data.results.slice(0, 5));
      } catch {
        setResults([]);
      }
    }, 300);
    return () => window.clearTimeout(id);
  }, [q, open]);

  const go = (href: string) => () => {
    setOpen(false);
    setQ("");
    router.push(href);
  };

  const items = useMemo<Item[]>(() => {
    const text = q.trim();
    const nav: Item[] = [
      { id: "today", label: "Today", icon: <Home className="size-4" />, run: go("/app"), group: "Go to" },
      { id: "ask", label: "Ask", icon: <MessageSquare className="size-4" />, run: go("/app/ask"), group: "Go to" },
      { id: "memory", label: "Memory", icon: <BookOpen className="size-4" />, run: go("/app/memory"), group: "Go to" },
      { id: "tasks", label: "Tasks & actions", icon: <CheckSquare className="size-4" />, run: go("/app/tasks"), group: "Go to" },
      { id: "people", label: "People & projects", icon: <Users className="size-4" />, run: go("/app/people"), group: "Go to" },
      { id: "dictate", label: "Dictate & paste", icon: <AudioLines className="size-4" />, run: go("/app/dictate"), group: "Go to" },
      { id: "integrations", label: "Integrations", icon: <Plug className="size-4" />, run: go("/app/integrations"), group: "Go to" },
      { id: "billing", label: "Plan & usage", icon: <CreditCard className="size-4" />, run: go("/app/billing"), group: "Go to" },
      { id: "settings", label: "Settings", icon: <Settings className="size-4" />, run: go("/app/settings"), group: "Go to" },
    ];
    const capture: Item[] = [
      { id: "rec", label: "Record a meeting", icon: <CircleDot className="size-4 text-signal" />, run: go("/app/record?mode=meeting"), group: "Capture" },
      { id: "vn", label: "Voice note", icon: <Mic className="size-4" />, run: go("/app/record?mode=voice_note"), group: "Capture" },
      { id: "note", label: "Write a note", icon: <NotebookPen className="size-4" />, run: go("/app/memory?new=note"), group: "Capture" },
      { id: "import", label: "Import a file", icon: <FileUp className="size-4" />, run: go("/app/memory?new=import"), group: "Capture" },
    ];
    const match = (i: Item) => !text || i.label.toLowerCase().includes(text.toLowerCase());
    const askItem: Item[] = text
      ? [{ id: "ask-q", label: `Ask: “${text}”`, hint: "Answer from memory, or plan the work", icon: <ArrowRight className="size-4" />, run: go(`/app/ask?q=${encodeURIComponent(text)}`), group: "Ask ResolveX" }]
      : [];
    const found: Item[] = (text.length >= 3 ? results : []).map((r) => ({
      id: `r-${r.ref}`,
      label: r.title,
      hint: r.excerpt.slice(0, 90),
      icon: <KindIcon kind={r.kind} />,
      run: go(`/app/memory/${r.captureId}${r.startMs != null ? `#t-${r.startMs}` : ""}`),
      group: "From your memory",
    }));
    return [...askItem, ...found, ...capture.filter(match), ...nav.filter(match)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, results]);

  useEffect(() => {
    if (open) window.setTimeout(() => input.current?.focus(), 30);
  }, [open]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    }
    if (e.key === "Enter") items[active]?.run();
  };

  let lastGroup = "";
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/25 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <motion.div
            role="dialog"
            aria-label="Command bar"
            initial={{ y: -12, scale: 0.98, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_40px_80px_-30px_rgba(11,18,32,0.5)]"
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <Search className="size-4 text-muted" />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                  if (e.target.value.trim().length < 3) setResults([]);
                }}
                onKeyDown={onKey}
                placeholder="Search memory, ask anything, or jump to…"
                className="h-14 flex-1 bg-transparent text-[16px] outline-none placeholder:text-faint"
              />
              <kbd className="keycap">esc</kbd>
            </div>
            <ul className="max-h-[52vh] overflow-y-auto p-2 quiet-scroll">
              {items.map((item, i) => {
                const header = item.group !== lastGroup ? item.group : null;
                lastGroup = item.group;
                return (
                  <li key={item.id}>
                    {header && <p className="label px-3 pt-3 pb-1.5">{header}</p>}
                    <button
                      onMouseEnter={() => setActive(i)}
                      onClick={item.run}
                      className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors", i === active ? "bg-ink text-paper" : "text-ink")}
                    >
                      <span className={cn("shrink-0", i === active ? "text-paper" : "text-muted")}>{item.icon}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px]">{item.label}</span>
                        {item.hint && <span className={cn("block truncate text-[12px]", i === active ? "text-[#9aa7bd]" : "text-muted")}>{item.hint}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
