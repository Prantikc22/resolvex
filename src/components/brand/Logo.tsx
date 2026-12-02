"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BRAND, MARK_FOLDS, MARK_OUTER, MARK_STAR } from "@/components/brand/mark";
import { cn } from "@/lib/utils";

/**
 * The ResolveX mark: a rounded diamond of four folded lobes around a
 * four-point star — things coming together and resolving. Pure SVG, crisp
 * from a 16px favicon to the footer signature.
 */
export function LogoMark({ className, mono = false, animate = false }: { className?: string; mono?: boolean; animate?: boolean; strokeWidth?: number }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const live = animate && !reduce;
  const body = (
    <>
      <defs>
        <linearGradient id={`g${id}`} x1="9" y1="7" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={BRAND.sky} />
          <stop offset="0.42" stopColor="#4f93ff" />
          <stop offset="1" stopColor={BRAND.blueDeep} />
        </linearGradient>
        <mask id={`m${id}`}>
          <rect width="48" height="48" fill="white" />
          <path d={MARK_STAR} fill="black" />
        </mask>
        <clipPath id={`c${id}`}>
          <path d={MARK_OUTER} />
        </clipPath>
      </defs>
      <g mask={`url(#m${id})`} clipPath={`url(#c${id})`}>
        <path d={MARK_OUTER} fill={mono ? "currentColor" : `url(#g${id})`} />
        {!mono && MARK_FOLDS.map((d, i) => <path key={i} d={d} fill={i % 2 ? "#ffffff" : "#06307f"} opacity={i % 2 ? 0.18 : 0.16} />)}
      </g>
    </>
  );
  return live ? (
    <motion.svg
      viewBox="0 0 48 48"
      className={cn("size-9", className)}
      aria-hidden="true"
      initial={{ rotate: -45, scale: 0.6, opacity: 0 }}
      whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
    >
      {body}
    </motion.svg>
  ) : (
    <svg viewBox="0 0 48 48" className={cn("size-9", className)} aria-hidden="true">
      {body}
    </svg>
  );
}

export function Wordmark({ className, mono = false }: { className?: string; mono?: boolean }) {
  return (
    <span className={cn("font-brand font-semibold tracking-[-0.035em] lowercase", className)}>
      resolve<span className={mono ? "" : "text-signal"}>x</span>
    </span>
  );
}

export function Logo({ className, inverted = false, size = "md" }: { className?: string; inverted?: boolean; size?: "sm" | "md" | "lg" }) {
  return (
    <span className={cn("inline-flex items-center", size === "lg" ? "gap-3" : "gap-2", inverted ? "text-paper" : "text-ink", className)} aria-label="ResolveX">
      <LogoMark className={size === "sm" ? "size-8" : size === "lg" ? "size-14" : "size-10"} />
      <Wordmark className={size === "sm" ? "text-[23px]" : size === "lg" ? "text-[44px]" : "text-[30px]"} />
    </span>
  );
}

/** Full-bleed footer signature. */
export function GiantWordmark({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-[1.8vw] text-paper select-none", className)} aria-label="ResolveX">
      <LogoMark animate className="size-[16vw] max-h-[220px] max-w-[220px] shrink-0" />
      <Wordmark className="text-[17vw] leading-[0.85] xl:text-[226px]" />
    </div>
  );
}
