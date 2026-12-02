"use client";

import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { useState } from "react";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="border-t border-ink">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <li key={item.q} className="border-b border-line">
            <button className="flex w-full items-center justify-between gap-6 py-5 text-left" onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
              <span className="text-[17px] font-medium tracking-[-0.01em]">{item.q}</span>
              <motion.span animate={{ rotate: isOpen ? 45 : 0 }} transition={{ duration: 0.3 }} className="shrink-0">
                <Plus className="size-5" />
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                  <p className="max-w-2xl pb-6 text-[15.5px] leading-relaxed text-ink-2">{item.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

/** Two panes on desktop (questions left, answer right); accordion on mobile. */
export function FaqPanes({ items }: { items: { q: string; a: string }[] }) {
  const [active, setActive] = useState(0);
  return (
    <>
      <div className="card-lift hidden overflow-hidden rounded-[28px] p-2 lg:grid lg:grid-cols-[0.95fr_1.05fr] lg:gap-2">
        <ul className="max-h-[560px] overflow-y-auto rounded-[22px] bg-ink p-2 text-paper [scrollbar-width:thin]" role="tablist" aria-label="Questions">
          {items.map((item, i) => (
            <li key={item.q}>
              <button
                role="tab"
                aria-selected={active === i}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                className="relative w-full rounded-2xl px-5 py-4 text-left text-[15.5px] leading-snug transition-colors"
              >
                {active === i && <motion.span layoutId="faq-active" className="absolute inset-0 rounded-2xl bg-night-2" transition={{ type: "spring", stiffness: 420, damping: 38 }} />}
                <span className={`relative ${active === i ? "text-paper" : "text-[#9aa7bd] hover:text-paper"}`}>{item.q}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="relative flex flex-col justify-start p-8" role="tabpanel">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
              <p className="text-right text-[14px] text-muted">{items[active].q}</p>
              <div className="mt-4 rounded-[20px] rounded-tl-md border border-line bg-paper p-6 text-[16.5px] leading-relaxed text-ink">{items[active].a}</div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="lg:hidden">
        <FaqList items={items} />
      </div>
    </>
  );
}
