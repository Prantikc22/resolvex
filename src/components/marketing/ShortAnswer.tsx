/** A concise, quotable answer at the top of a page — what answer engines lift. */
export function ShortAnswer({ question, answer, updated }: { question: string; answer: string; updated?: string }) {
  return (
    <aside className="rounded-2xl border border-ink bg-card p-6 md:p-8" aria-label="Short answer">
      <p className="label">Short answer</p>
      <p className="mt-2 text-[15px] font-medium">{question}</p>
      <p className="mt-3 text-[17px] leading-relaxed text-ink-2">{answer}</p>
      {updated && <p className="mono mt-4 text-[11px] text-muted">Reviewed {updated} · based on each product&apos;s public website</p>}
    </aside>
  );
}
