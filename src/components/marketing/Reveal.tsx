"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment, type ReactNode } from "react";

export function Reveal({ children, delay = 0, className, y = 24 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Headline that rises word by word, with a mask, like type being set.
 * `now` plays it in plain CSS, for the top of a page, so it never waits for scripts. */
export function SetType({ text, className, delay = 0, accent, now = false }: { text: string; className?: string; delay?: number; accent?: string; now?: boolean }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  // `accent` is a phrase from `text`, shown in colour.
  const at = accent ? text.lastIndexOf(accent) : -1;
  const from = at < 0 ? -1 : text.slice(0, at).split(" ").length - 1;
  const to = at < 0 ? -1 : from + accent!.split(" ").length;
  return (
    <span className={className} aria-label={text}>
      {words.map((word, i) => {
        const tone = i >= from && i < to ? "accent inline-block" : "inline-block";
        return (
          <Fragment key={`${word}-${i}`}>
            {/* The space sits between words, so centred lines stay centred. */}
            {i > 0 && " "}
            <span className="-mx-[0.06em] -mb-[0.12em] inline-block overflow-hidden px-[0.06em] pb-[0.12em] align-bottom" aria-hidden="true">
              {now ? (
                <span className={`set-now ${tone}`} style={{ animationDelay: `${delay + i * 0.06}s` }}>{word}</span>
              ) : (
                <motion.span
                  className={tone}
                  initial={reduce ? false : { y: "105%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: delay + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                >
                  {word}
                </motion.span>
              )}
            </span>
          </Fragment>
        );
      })}
    </span>
  );
}
