"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { Copy, Mic, RotateCcw, Square } from "lucide-react";
import { toast } from "sonner";
import { cleanDictation } from "@/lib/text/cleanup";
import { applyLocalTransform, type TransformId } from "@/lib/text/smart-paste";
import type { Tool } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** All tools run in the browser. No network, no AI, no cost. */
export function ToolRuntime({ tool }: { tool: Tool }) {
  switch (tool.kind) {
    case "typing":
      return <TypingTest />;
    case "meetingCost":
      return <MeetingCost />;
    case "timeSaved":
      return <TimeSaved />;
    case "dictation":
      return <BrowserDictation />;
    case "fillers":
      return <Fillers tool={tool} />;
    default:
      return <TextTool tool={tool} />;
  }
}

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-[22px] border border-line bg-card p-5 md:p-6", className)}>{children}</div>;
}

function CopyButton({ value }: { value: string }) {
  return (
    <button
      disabled={!value}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        toast("Copied");
      }}
      className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13.5px] text-paper disabled:opacity-40"
    >
      <Copy className="size-3.5" /> Copy
    </button>
  );
}

function TextTool({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(tool.sample ?? "");
  const [mode, setMode] = useState<TransformId>(tool.transforms![0].id);
  const output = useMemo(() => {
    if (!input.trim()) return "";
    const result = applyLocalTransform(mode, input);
    return result ?? "That doesn't look like the right kind of input for this — check the example.";
  }, [input, mode]);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[14px] font-medium">Your text</p>
          <button onClick={() => setInput("")} className="text-[13px] text-muted hover:text-ink">Clear</button>
        </div>
        <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={tool.placeholder} rows={12} className="code w-full resize-y rounded-xl border border-line bg-paper p-3 text-[13px] leading-relaxed outline-none focus:border-ink" />
      </Panel>
      <Panel className="flex flex-col">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {tool.transforms!.map((t) => (
            <button key={t.id} onClick={() => setMode(t.id)} className={cn("relative rounded-full border px-3 py-1.5 text-[13px] transition-colors", mode === t.id ? "border-ink text-paper" : "border-line text-ink-2 hover:border-ink")}>
              {mode === t.id && <motion.span layoutId={`tool-${tool.slug}`} className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 450, damping: 36 }} />}
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
        <pre className="code min-h-[260px] flex-1 overflow-auto rounded-xl bg-paper p-3 text-[13px] leading-relaxed whitespace-pre-wrap">{output}</pre>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[12.5px] text-muted">Runs in your browser — nothing is uploaded.</span>
          <CopyButton value={output} />
        </div>
      </Panel>
    </div>
  );
}

function Fillers({ tool }: { tool: Tool }) {
  const [input, setInput] = useState(tool.sample ?? "");
  const output = useMemo(() => cleanDictation(input), [input]);
  const removed = Math.max(0, input.split(/\s+/).filter(Boolean).length - output.split(/\s+/).filter(Boolean).length);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel>
        <p className="mb-3 text-[14px] font-medium">Original</p>
        <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={tool.placeholder} rows={12} className="w-full resize-y rounded-xl border border-line bg-paper p-3 text-[15px] leading-relaxed outline-none focus:border-ink" />
      </Panel>
      <Panel className="flex flex-col">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-[14px] font-medium">Cleaned</p>
          <span className="rounded-full bg-moss-wash px-2.5 py-1 text-[12.5px] text-moss">{removed} words removed</span>
        </div>
        <p className="min-h-[260px] flex-1 rounded-xl bg-paper p-3 text-[15px] leading-relaxed whitespace-pre-wrap">{output}</p>
        <div className="mt-3 flex justify-end"><CopyButton value={output} /></div>
      </Panel>
    </div>
  );
}

const PASSAGE =
  "Most of the work we do happens in conversations. Decisions are made on calls, promises are made in passing, and the follow-up email is written later from memory. Speaking is about three times faster than typing, and a good assistant can remember what was said so you do not have to.";

function TypingTest() {
  const [typed, setTyped] = useState("");
  const [start, setStart] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [wordsPerDay, setWordsPerDay] = useState(2500);
  const done = typed.length >= PASSAGE.length;
  useEffect(() => {
    if (!start || done) return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [start, done]);
  const minutes = start ? Math.max((now - start) / 60000, 1 / 60) : 0;
  let correct = 0;
  for (let i = 0; i < typed.length; i += 1) if (typed[i] === PASSAGE[i]) correct += 1;
  const wpm = start ? Math.round(correct / 5 / minutes) : 0;
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
  const typingMin = wpm ? wordsPerDay / wpm : 0;
  const speakingMin = wordsPerDay / 150;
  return (
    <div className="space-y-4">
      <Panel>
        <p className="text-[18px] leading-relaxed">
          {PASSAGE.split("").map((ch, i) => (
            <span key={i} className={cn(i < typed.length ? (typed[i] === ch ? "text-ink" : "bg-brick-wash text-brick") : "text-faint", i === typed.length && "border-b-2 border-signal")}>
              {ch}
            </span>
          ))}
        </p>
        <textarea
          value={typed}
          onChange={(e) => {
            if (!start) {
              setStart(Date.now());
              setNow(Date.now());
            }
            if (!done) setTyped(e.target.value.slice(0, PASSAGE.length));
          }}
          rows={3}
          placeholder="Start typing the passage above…"
          className="mt-4 w-full resize-none rounded-xl border border-line bg-paper p-3 text-[16px] outline-none focus:border-ink"
          aria-label="Type the passage"
        />
        <div className="mt-3 flex items-center justify-between">
          <button onClick={() => { setTyped(""); setStart(null); setNow(0); }} className="inline-flex items-center gap-1.5 text-[13.5px] text-muted hover:text-ink"><RotateCcw className="size-3.5" /> Restart</button>
          <span className="text-[13px] text-muted">{done ? "Done!" : start ? "Keep going…" : "Timer starts when you type"}</span>
        </div>
      </Panel>
      <div className="grid gap-3 md:grid-cols-3">
        <Panel><p className="text-[13px] text-muted">Your speed</p><p className="display mt-2 text-[56px] tabular-nums">{wpm}</p><p className="text-[13px] text-muted">words per minute</p></Panel>
        <Panel><p className="text-[13px] text-muted">Accuracy</p><p className="display mt-2 text-[56px] tabular-nums">{accuracy}%</p><p className="text-[13px] text-muted">characters correct</p></Panel>
        <Panel className="bg-ink text-paper">
          <p className="text-[13px] text-[#9aa7bd]">If you wrote {wordsPerDay.toLocaleString("en-US")} words a day</p>
          <p className="display mt-2 text-[56px] tabular-nums">{wpm ? Math.max(0, Math.round(typingMin - speakingMin)) : "—"}<span className="text-[22px]"> min</span></p>
          <p className="text-[13px] text-[#9aa7bd]">saved daily by speaking at ~150 wpm</p>
          <input type="range" min={500} max={8000} step={250} value={wordsPerDay} onChange={(e) => setWordsPerDay(Number(e.target.value))} className="mt-4 w-full accent-[var(--color-signal)]" aria-label="Words per day" />
        </Panel>
      </div>
    </div>
  );
}

function NumberField({ label, value, onChange, step = 1, suffix }: { label: string; value: number; onChange: (n: number) => void; step?: number; suffix?: string }) {
  return (
    <label className="block">
      <span className="text-[13.5px] text-ink-2">{label}</span>
      <span className="mt-1.5 flex items-center rounded-xl border border-line bg-paper focus-within:border-ink">
        <input type="number" min={0} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-11 w-full bg-transparent px-3 text-[16px] tabular-nums outline-none" />
        {suffix && <span className="pr-3 text-[13px] text-muted">{suffix}</span>}
      </span>
    </label>
  );
}

function MeetingCost() {
  const [people, setPeople] = useState(6);
  const [salary, setSalary] = useState(90000);
  const [minutes, setMinutes] = useState(60);
  const [perWeek, setPerWeek] = useState(1);
  const [overhead, setOverhead] = useState(1.3);
  const hourly = (salary / 2080) * overhead;
  const cost = people * hourly * (minutes / 60);
  const fmt = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
      <Panel className="space-y-4">
        <NumberField label="Attendees" value={people} onChange={setPeople} />
        <NumberField label="Average annual salary" value={salary} onChange={setSalary} step={5000} suffix="USD / year" />
        <NumberField label="Length" value={minutes} onChange={setMinutes} step={15} suffix="minutes" />
        <NumberField label="How often" value={perWeek} onChange={setPerWeek} suffix="times / week" />
        <NumberField label="Overhead multiplier (benefits, taxes)" value={overhead} onChange={setOverhead} step={0.1} suffix="×" />
      </Panel>
      <Panel className="flex flex-col justify-between bg-ink text-paper">
        <div>
          <p className="text-[14px] text-[#9aa7bd]">This meeting costs</p>
          <motion.p key={Math.round(cost)} initial={{ opacity: 0.4, y: 6 }} animate={{ opacity: 1, y: 0 }} className="display mt-3 text-[76px] tabular-nums">{fmt(cost)}</motion.p>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-night-line pt-5">
            <div><p className="text-[13px] text-[#9aa7bd]">Per week</p><p className="text-[28px] font-semibold tabular-nums">{fmt(cost * perWeek)}</p></div>
            <div><p className="text-[13px] text-[#9aa7bd]">Per year (48 weeks)</p><p className="text-[28px] font-semibold tabular-nums">{fmt(cost * perWeek * 48)}</p></div>
          </div>
        </div>
        <p className="mt-6 text-[13px] text-[#9aa7bd]">Hourly cost = salary ÷ 2,080 hours × overhead. The most expensive meeting is the one you have twice because nobody wrote down what was decided.</p>
      </Panel>
    </div>
  );
}

function TimeSaved() {
  const [emails, setEmails] = useState(25);
  const [wordsPer, setWordsPer] = useState(80);
  const [wpm, setWpm] = useState(40);
  const [meetings, setMeetings] = useState(12);
  const [noteMin, setNoteMin] = useState(10);
  const [followMin, setFollowMin] = useState(8);
  const typingWeek = (emails * wordsPer * 5) / wpm - (emails * wordsPer * 5) / 150;
  const notesWeek = meetings * noteMin;
  const followWeek = meetings * followMin * 0.7;
  const total = Math.max(0, typingWeek + notesWeek + followWeek);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
      <Panel className="grid gap-4 sm:grid-cols-2">
        <NumberField label="Messages & emails per day" value={emails} onChange={setEmails} />
        <NumberField label="Words per message" value={wordsPer} onChange={setWordsPer} step={10} />
        <NumberField label="Your typing speed" value={wpm} onChange={setWpm} suffix="wpm" />
        <NumberField label="Meetings per week" value={meetings} onChange={setMeetings} />
        <NumberField label="Minutes writing notes per meeting" value={noteMin} onChange={setNoteMin} />
        <NumberField label="Minutes on each follow-up" value={followMin} onChange={setFollowMin} />
      </Panel>
      <Panel className="flex flex-col justify-between bg-ink text-paper">
        <div>
          <p className="text-[14px] text-[#9aa7bd]">You could get back about</p>
          <p className="display mt-3 text-[76px] tabular-nums">{(total / 60).toFixed(1)}<span className="text-[28px]"> hours / week</span></p>
          <p className="mt-2 text-[17px]">≈ {Math.round((total / 60) * 48)} hours a year</p>
          <ul className="mt-6 space-y-2 border-t border-night-line pt-5 text-[14px] text-[#d5ddeb]">
            <li>Speaking instead of typing (150 vs {wpm} wpm, 5 days): {Math.round(typingWeek)} min</li>
            <li>Notes written for you: {Math.round(notesWeek)} min</li>
            <li>Follow-ups drafted (assumes 70% time saved): {Math.round(followWeek)} min</li>
          </ul>
        </div>
        <p className="mt-6 text-[12.5px] text-[#9aa7bd]">An estimate with the assumptions shown — change them to match your week.</p>
      </Panel>
    </div>
  );
}

type SpeechRec = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function BrowserDictation() {
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [raw, setRaw] = useState("");
  const [interim, setInterim] = useState("");
  const rec = useRef<SpeechRec | null>(null);
  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      const id = window.setTimeout(() => setSupported(false), 0);
      return () => window.clearTimeout(id);
    }
    const r = new Ctor();
    r.continuous = true;
    r.interimResults = true;
    r.lang = navigator.language || "en-US";
    r.onresult = (e) => {
      let finalText = "";
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        const res = e.results[i];
        if (res.isFinal) finalText += `${res[0].transcript} `;
        else interimText += res[0].transcript;
      }
      if (finalText) setRaw((t) => `${t}${finalText}`);
      setInterim(interimText);
    };
    r.onend = () => setListening(false);
    r.onerror = (e) => {
      setListening(false);
      if (e.error === "not-allowed") toast.error("Microphone access is blocked for this site.");
    };
    rec.current = r;
    return () => r.stop();
  }, []);
  const cleaned = useMemo(() => cleanDictation(raw), [raw]);
  if (!supported) {
    return <Panel><p className="text-[15px]">Your browser doesn&apos;t offer built-in speech recognition. Try Chrome, Edge or Safari — or the ResolveX Mac app, which works everywhere.</p></Panel>;
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
      <Panel className="flex flex-col items-center justify-center py-10 text-center">
        <button
          onClick={() => {
            if (listening) rec.current?.stop();
            else {
              rec.current?.start();
              setListening(true);
            }
          }}
          className={cn("grid size-24 place-items-center rounded-full transition-all", listening ? "scale-105 bg-signal text-white" : "bg-ink text-paper hover:scale-105")}
          aria-label={listening ? "Stop" : "Start dictation"}
        >
          {listening ? <Square className="size-7 fill-current" /> : <Mic className="size-8" />}
        </button>
        <p className="mt-4 text-[14px] text-muted">{listening ? "Listening — say “new line” or “scratch that”" : "Click and start talking"}</p>
        <p className="mt-6 text-[12px] text-muted">Recognition uses your browser&apos;s speech service. Clean-up runs on your device.</p>
      </Panel>
      <Panel className="flex flex-col">
        <p className="mb-3 text-[14px] font-medium">Your text</p>
        <p className="min-h-[220px] flex-1 rounded-xl bg-paper p-4 text-[16px] leading-relaxed whitespace-pre-wrap">
          {cleaned}
          {interim && <span className="text-faint"> {interim}</span>}
          {!cleaned && !interim && <span className="text-faint">Your words appear here, cleaned up.</span>}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <button onClick={() => setRaw("")} className="text-[13px] text-muted hover:text-ink">Clear</button>
          <CopyButton value={cleaned} />
        </div>
      </Panel>
    </div>
  );
}
