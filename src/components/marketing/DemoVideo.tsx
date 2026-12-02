"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Pause, Play } from "lucide-react";
import { DEMO_CHAPTERS } from "@/lib/demo-video";
import { cn } from "@/lib/utils";

/**
 * The real product, recorded end to end. Plays muted when in view; chapter
 * labels are rendered here (not burned in) so they stay sharp and readable.
 */
export function DemoVideo() {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const inView = useInView(wrap, { margin: "-25%" });
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const total = DEMO_CHAPTERS[DEMO_CHAPTERS.length - 1].end;
  const chapter = DEMO_CHAPTERS.findIndex((c) => time >= c.start && time < c.end);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (inView && !userPaused) void v.play().catch(() => undefined);
    else v.pause();
  }, [inView, userPaused]);

  const seek = (t: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = t + 0.01;
    setUserPaused(false);
    void v.play().catch(() => undefined);
  };

  return (
    <section id="demo" className="surface-night scroll-mt-16 text-paper">
      <div className="mx-auto max-w-[1240px] px-5 py-24 md:px-8 md:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="label !text-[#9aa7bd]">The real product, recorded</p>
            <h2 className="display mt-4 max-w-3xl text-[40px] md:text-[60px]">
              Watch it work. <span className="serif font-normal italic">No mockups.</span>
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-[#9aa7bd]">
            One take in the web app. You don&apos;t need it open to record: on Mac or Windows press Ctrl+⌥+N from any app (or let it catch your Zoom call); on your phone say “Record a voice note in ResolveX”. It all lands in the same memory.
          </p>
        </div>

        <div ref={wrap} className="mt-12 grid gap-6 [&>*]:min-w-0 lg:grid-cols-[1fr_260px]">
          <div className="relative overflow-hidden rounded-[22px] border border-white/10 bg-black shadow-[0_60px_120px_-60px_rgba(0,0,0,0.9)]">
            <video
              ref={video}
              src="/videos/resolvex-demo.mp4"
              poster="/videos/resolvex-demo-poster.jpg"
              muted
              loop
              playsInline
              preload="metadata"
              onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              className="block aspect-[16/10] w-full object-cover"
              aria-label="Screen recording of ResolveX recording a call, writing notes, answering a question and preparing a follow-up"
            />
            <AnimatePresence mode="wait">
              {chapter >= 0 && (
                <motion.p
                  key={chapter}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="pointer-events-none absolute bottom-14 left-1/2 max-w-[90%] -translate-x-1/2 rounded-full bg-ink/85 px-4 py-2 text-center text-[13.5px] text-paper backdrop-blur md:text-[15px]"
                >
                  {DEMO_CHAPTERS[chapter].label}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/70 to-transparent px-4 pt-8 pb-3">
              <button
                onClick={() => {
                  const v = video.current;
                  if (!v) return;
                  if (v.paused) { setUserPaused(false); void v.play(); } else { setUserPaused(true); v.pause(); }
                }}
                className="grid size-8 place-items-center rounded-full bg-paper text-ink"
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? <Pause className="size-3.5 fill-current" /> : <Play className="size-3.5 fill-current" />}
              </button>
              <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                <div className="absolute inset-y-0 left-0 rounded-full bg-signal" style={{ width: `${Math.min(100, (time / total) * 100)}%` }} />
              </div>
              <span className="text-[12px] text-[#d5ddeb] tabular-nums">0:{String(Math.floor(time)).padStart(2, "0")}</span>
            </div>
          </div>

          <ol className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {DEMO_CHAPTERS.map((c, i) => (
              <li key={c.label} className="shrink-0 lg:shrink">
                <button onClick={() => seek(c.start)} className={cn("w-56 rounded-2xl border px-4 py-3 text-left text-[13.5px] leading-snug transition-colors lg:w-full", i === chapter ? "border-white/25 bg-white/10 text-paper" : "border-white/10 text-[#9aa7bd] hover:text-paper")}>
                  <span className="mr-2 text-[11.5px] tabular-nums opacity-60">0:{String(Math.floor(c.start)).padStart(2, "0")}</span>
                  {c.label.split(" · ")[0]}
                </button>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-6 text-[12.5px] text-[#8592ab]">
          Recorded on the ResolveX web app, 2 December 2026. The call is two synthetic voices played into the microphone; everything after that is the product running live. Waits are sped up where marked. The email isn&apos;t sent because no Gmail account was connected — it stays a draft until you approve it.
        </p>
      </div>
    </section>
  );
}
