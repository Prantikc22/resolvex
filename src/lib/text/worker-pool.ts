/**
 * Runs up to `size` copies of a worker loop. Each worker takes jobs until none
 * are left; every new job wakes another one, so it never waits for a busy one.
 */
export function createWorkerPool(size: number, work: () => Promise<void>) {
  const running = new Set<Promise<void>>();
  return {
    /** Call after adding a job. */
    wake() {
      if (running.size >= size) return;
      const run: Promise<void> = work()
        .catch(() => undefined)
        .finally(() => running.delete(run));
      running.add(run);
    },
    /** Resolves once every worker has run out of jobs. */
    async idle() {
      while (running.size) await Promise.all(running);
    },
  };
}
