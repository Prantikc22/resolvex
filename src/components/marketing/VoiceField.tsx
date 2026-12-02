"use client";

import { useEffect, useRef } from "react";

/**
 * Hero artwork: a field of fine ink lines. On the left they ripple like a
 * voice; moving right they settle into calm, straight lines — speech
 * resolving into order. One line carries the signal colour. The cursor
 * stirs the field. Pure canvas, no images, no gradients.
 */
export function VoiceField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;
    const mouse = { x: -9999, y: -9999, energy: 0 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const LINES = 34;
    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const gap = height / (LINES + 1);
      const signalLine = Math.round(LINES * 0.86);
      for (let i = 0; i < LINES; i += 1) {
        const base = gap * (i + 1);
        const phase = i * 0.37;
        const isSignal = i === signalLine;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 6) {
          const p = x / width;
          // Speech on the left, resolving to calm on the right.
          const envelope = Math.pow(Math.max(0, 1 - p * 1.35), 1.6);
          const syllables = 0.55 + 0.45 * Math.sin(t * 0.0011 + p * 9 + phase);
          let amp = envelope * syllables * gap * 1.6;
          const dx = x - mouse.x;
          const dy = base - mouse.y;
          const near = Math.exp(-(dx * dx + dy * dy) / 26000) * mouse.energy;
          amp += near * gap * 1.4;
          const y = base + Math.sin(x * 0.018 + t * 0.0016 + phase) * amp + Math.sin(x * 0.051 - t * 0.0021 + phase * 2) * amp * 0.35;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isSignal ? "rgba(29,107,255,0.55)" : `rgba(11,18,32,${0.05 + 0.05 * Math.sin(phase * 3) ** 2})`;
        ctx.lineWidth = isSignal ? 1.4 : 1;
        ctx.stroke();
      }
      mouse.energy *= 0.96;
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.energy = Math.min(1, mouse.energy + 0.12);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(canvas);
    if (reduce) draw(0);
    else {
      raf = requestAnimationFrame(loop);
      window.addEventListener("pointermove", onMove, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
