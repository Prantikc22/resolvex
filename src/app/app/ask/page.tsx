"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, History, MonitorUp, Plus, TextSelect, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Answer, Sources, type Citation } from "@/components/app/Answer";
import { PlanCard } from "@/components/app/PlanCard";
import { Button, Dialog, Textarea } from "@/components/ui";
import { api, ApiError, useApi } from "@/lib/client/api";
import { cn, relativeTime } from "@/lib/utils";
import { isStoreApp } from "@/lib/storeApp";

type Message = { id: string; role: "user" | "assistant"; content: string; citations: Citation[]; plan_id: string | null; created_at: string; pending?: boolean };

async function captureScreenFrame(): Promise<string> {
  const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 1 }, audio: false });
  try {
    const track = stream.getVideoTracks()[0];
    const video = document.createElement("video");
    video.srcObject = stream;
    video.muted = true;
    await video.play();
    await new Promise((r) => setTimeout(r, 250));
    const scale = Math.min(1, 1280 / video.videoWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")!.drawImage(video, 0, 0, canvas.width, canvas.height);
    track.stop();
    return canvas.toDataURL("image/jpeg", 0.72);
  } finally {
    stream.getTracks().forEach((t) => t.stop());
  }
}

function AskInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [conversationId, setConversationId] = useState<string | null>(params.get("c"));
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [selection, setSelection] = useState("");
  const [selectionOpen, setSelectionOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { data: history, reload: reloadHistory } = useApi<{ conversations: { id: string; title: string; updated_at: string }[] }>("/api/conversations");
  const bottom = useRef<HTMLDivElement>(null);
  const sentInitial = useRef(false);

  const loadConversation = useCallback(async (id: string) => {
    const data = await api<{ messages: Message[] }>(`/api/conversations/${id}`);
    setMessages(data.messages);
    setConversationId(id);
    setHistoryOpen(false);
  }, []);

  useEffect(() => {
    const c = params.get("c");
    if (c) void Promise.resolve(c).then(loadConversation).catch(() => undefined);
  }, [params, loadConversation]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || busy) return;
      setBusy(true);
      setInput("");
      const temp: Message = { id: `tmp-${Date.now()}`, role: "user", content: message, citations: [], plan_id: null, created_at: new Date().toISOString() };
      setMessages((m) => [...m, temp, { ...temp, id: "pending", role: "assistant", content: "", pending: true }]);
      try {
        const result = await api<{ conversationId: string; message: Message }>("/api/assistant", {
          method: "POST",
          json: { message, conversationId: conversationId ?? undefined, context: { screenshot, selection: selection || null } },
        });
        setConversationId(result.conversationId);
        setMessages((m) => [...m.filter((x) => x.id !== "pending"), result.message]);
        window.dispatchEvent(new Event("rx:reminders-changed"));
        setScreenshot(null);
        setSelection("");
        if (!conversationId) {
          router.replace(`/app/ask?c=${result.conversationId}`, { scroll: false });
          void reloadHistory();
        }
      } catch (err) {
        const e = err as ApiError;
        setMessages((m) => m.filter((x) => x.id !== "pending"));
        setInput(message);
        toast.error(e.message, e.code === "limit_reached" && !isStoreApp() ? { action: { label: "See plans", onClick: () => router.push("/app/billing") } } : undefined);
      } finally {
        setBusy(false);
      }
    },
    [busy, conversationId, screenshot, selection, router, reloadHistory],
  );

  useEffect(() => {
    const q = params.get("q");
    if (q && !sentInitial.current) {
      sentInitial.current = true;
      void send(q);
    }
  }, [params, send]);

  const shareScreen = async () => {
    try {
      setScreenshot(await captureScreenFrame());
      toast("Screen captured. Only this one image is shared, with your next question.");
    } catch {
      toast("Screen sharing was cancelled.");
    }
  };

  const newChat = () => {
    setMessages([]);
    setConversationId(null);
    router.replace("/app/ask", { scroll: false });
  };

  return (
    <div className="flex min-h-[calc(100dvh-10rem)] flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-[28px] font-semibold tracking-[-0.035em]">Ask</h1>
        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setHistoryOpen(true)}>
            <History className="size-4" /> History
          </Button>
          <Button variant="ghost" size="sm" onClick={newChat}>
            <Plus className="size-4" /> New
          </Button>
        </div>
      </div>

      <div className="flex-1 py-8">
        {messages.length === 0 && (
          <div className="mx-auto max-w-xl pt-10 text-center">
            <p className="text-[28px] leading-tight font-semibold tracking-[-0.03em]">What do you need to know, or get done?</p>
            <p className="mt-3 text-[14.5px] text-muted">Questions are answered from your memory with sources. Requests like “draft a follow-up and remind me Friday” become steps you approve.</p>
            <div className="mt-8 grid gap-2 text-left sm:grid-cols-2">
              {[
                "What did we decide about pricing last week?",
                "What commitments did I make to clients this month?",
                "Summarise today's meeting, draft a follow-up email and remind me to call them Friday",
                "Remind me to send the contract tomorrow at 10am",
              ].map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-xl border border-line bg-card px-4 py-3 text-[13.5px] text-ink-2 transition-colors hover:border-ink hover:text-ink">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.map((m) => (
            <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
              {m.role === "user" ? (
                <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-[15px] text-paper">{m.content}</div>
              ) : m.pending ? (
                <div className="flex items-center gap-2 text-[14px] text-muted">
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span key={i} className="size-1.5 rounded-full bg-ink" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }} />
                    ))}
                  </span>
                  Searching your memory…
                </div>
              ) : (
                <div>
                  <Answer text={m.content} citations={m.citations} />
                  <Sources citations={m.citations} />
                  {m.plan_id && (
                    <div className="mt-4">
                      <PlanCard planId={m.plan_id} />
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          ))}
          <div ref={bottom} />
        </div>
      </div>

      <div className="sticky bottom-20 mx-auto w-full max-w-3xl md:bottom-6">
        <AnimatePresence>
          {(screenshot || selection) && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-2 flex flex-wrap gap-2">
              {screenshot && (
                <span className="inline-flex items-center gap-2 rounded-full bg-signal-wash py-1 pr-1 pl-1 text-[12.5px] text-signal-ink">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={screenshot} alt="Shared screen" className="h-6 w-10 rounded-full object-cover" />
                  Screen attached
                  <button onClick={() => setScreenshot(null)} className="grid size-5 place-items-center rounded-full hover:bg-signal/20" aria-label="Remove screenshot">
                    <X className="size-3" />
                  </button>
                </span>
              )}
              {selection && (
                <span className="inline-flex items-center gap-2 rounded-full bg-paper-2 py-1 pr-1 pl-3 text-[12.5px]">
                  Text attached · {selection.length} chars
                  <button onClick={() => setSelection("")} className="grid size-5 place-items-center rounded-full hover:bg-line" aria-label="Remove text">
                    <X className="size-3" />
                  </button>
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="rounded-2xl border border-ink bg-card p-2 shadow-[0_20px_50px_-30px_rgba(11,18,32,0.4)]"
        >
          <Textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
            placeholder="Ask, or say what to get done…"
            className="max-h-48 min-h-[48px] border-0 bg-transparent focus:border-0"
            aria-label="Message"
          />
          <div className="flex items-center justify-between px-1">
            <div className="flex gap-1">
              <button type="button" onClick={shareScreen} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12.5px] text-ink-2 hover:bg-paper-2" title="Share one screenshot with your next question">
                <MonitorUp className="size-4" /> Share screen
              </button>
              <button type="button" onClick={() => setSelectionOpen(true)} className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[12.5px] text-ink-2 hover:bg-paper-2">
                <TextSelect className="size-4" /> Add text
              </button>
            </div>
            <button type="submit" disabled={busy || !input.trim()} className="grid size-9 place-items-center rounded-xl bg-ink text-paper transition-opacity disabled:opacity-30" aria-label="Send">
              <ArrowUp className="size-4" />
            </button>
          </div>
        </form>
      </div>

      <Dialog open={selectionOpen} onClose={() => setSelectionOpen(false)} title="Add context text">
        <p className="mb-3 text-[13.5px] text-muted">Paste an email, document excerpt or error message. It&apos;s sent only with your next question.</p>
        <Textarea rows={8} value={selection} onChange={(e) => setSelection(e.target.value)} placeholder="Paste here…" />
        <div className="mt-4 flex justify-end">
          <Button onClick={() => setSelectionOpen(false)}>Attach</Button>
        </div>
      </Dialog>

      <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)} title="Conversations">
        <ul className="-mx-2 space-y-0.5">
          {history?.conversations.length === 0 && <p className="px-2 text-[14px] text-muted">No conversations yet.</p>}
          {history?.conversations.map((c) => (
            <li key={c.id} className="group flex items-center gap-2">
              <button onClick={() => loadConversation(c.id).then(() => router.replace(`/app/ask?c=${c.id}`))} className={cn("flex-1 truncate rounded-lg px-2 py-2 text-left text-[14px] hover:bg-paper-2", c.id === conversationId && "bg-paper-2")}>
                {c.title}
                <span className="ml-2 text-[12px] text-muted">{relativeTime(c.updated_at)}</span>
              </button>
              <button
                onClick={async () => {
                  await api(`/api/conversations/${c.id}`, { method: "DELETE" });
                  if (c.id === conversationId) newChat();
                  void reloadHistory();
                }}
                className="grid size-8 place-items-center rounded-lg text-muted opacity-0 group-hover:opacity-100 hover:text-brick"
                aria-label="Delete conversation"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </Dialog>
    </div>
  );
}

export default function AskPage() {
  return (
    <Suspense>
      <AskInner />
    </Suspense>
  );
}
