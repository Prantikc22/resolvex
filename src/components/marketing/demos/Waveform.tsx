"use client";

import { useEffect, useRef } from "react";

/**
 * Bar meter driven by a level source. With no source it simulates speech
 * cadence (syllable pulses with pauses), which is what the marketing demos use.
 */
export function Waveform({
  active,
  bars = 24,
  className,
  color = "currentColor",
  level,
}: {
  active: boolean;
  bars?: number;
  className?: string;
  color?: string;
  /** 0..1 live input level; omit to simulate */
  level?: number;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const levelRef = useRef(level ?? 0);
  useEffect(() => {
    levelRef.current = level ?? 0;
  }, [level]);

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const rects = Array.from(svg.querySelectorAll("rect"));
    const values = new Array(bars).fill(0.08);
    let frame = 0;
    let raf = 0;
    const simulated = level === undefined;
    const tick = () => {
      frame += 1;
      const t = frame / 60;
      // syllable envelope: ~4 Hz pulses with occasional breath pauses
      const envelope = simulated
        ? Math.max(0, Math.sin(t * 8.2) * 0.5 + 0.5) * (Math.sin(t * 0.9) > -0.6 ? 1 : 0.15)
        : levelRef.current;
      for (let i = 0; i < bars; i += 1) {
        const center = 1 - Math.abs(i - bars / 2) / (bars / 2);
        const jitter = 0.55 + 0.45 * Math.sin(t * 13 + i * 1.7) * Math.cos(t * 7 + i);
        const target = active ? 0.08 + envelope * (0.35 + 0.65 * center) * jitter : 0.08;
        values[i] += (target - values[i]) * 0.35;
        const h = Math.max(2, values[i] * 28);
        rects[i]?.setAttribute("height", h.toFixed(2));
        rects[i]?.setAttribute("y", ((32 - h) / 2).toFixed(2));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, bars, level === undefined]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <svg ref={ref} viewBox={`0 0 ${bars * 5} 32`} className={className} aria-hidden="true">
      {Array.from({ length: bars }, (_, i) => (
        <rect key={i} x={i * 5 + 1} y={15} width={2.6} height={2} rx={1.3} fill={color} />
      ))}
    </svg>
  );
}
