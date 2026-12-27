import assert from "node:assert/strict";
import { test } from "node:test";
import { createCoachTrigger, PauseCutter } from "../src/lib/text/live-pieces";
import { createWorkerPool } from "../src/lib/text/worker-pool";
import { latestQuestion } from "../src/lib/text/live";

const RATE = 16_000;
const frame = (level: number) => Float32Array.from({ length: 1600 }, (_, i) => level * Math.SQRT2 * Math.sin(i / 3)); // 100 ms
/** Feeds [seconds, level] stretches; returns the times at which pieces were cut. */
function cuts(stretches: [number, number][], minSeconds = 4) {
  const cutter = new PauseCutter({ minSeconds, maxSeconds: 45 });
  const at: number[] = [];
  let t = 0;
  for (const [seconds, level] of stretches)
    for (let i = 0; i < seconds * 10; i += 1) {
      t += 0.1;
      if (cutter.push(frame(level), RATE)) {
        at.push(Math.round(t * 10) / 10);
        cutter.reset();
      }
    }
  return at;
}

test("a piece is sent under a second after someone stops talking", () => {
  const [first] = cuts([[6, 0.08], [2, 0.001]]);
  assert.ok(first >= 6.6 && first <= 6.9, `cut at ${first}`);
});
test("short breaths don't cut a sentence, but do after a long stretch", () => {
  assert.deepEqual(cuts([[5, 0.08], [0.4, 0.001], [0.9, 0.08]]), []);
  assert.equal(cuts([[16, 0.08], [0.5, 0.001], [3, 0.08]]).length, 1);
});
test("silence alone is not sent early, and constant noise still falls back to 45s", () => {
  assert.deepEqual(cuts([[40, 0.001]]), []);
  assert.deepEqual(cuts([[50, 0.05]]).map(Math.round), [45]);
});
test("quiet speakers over room noise are still heard as speech", () => {
  assert.equal(cuts([[10, 0.002], [5, 0.018], [1.5, 0.002]]).length, 1);
});
test("the cut falls inside the pause, so the next word keeps its start", () => {
  const c = new PauseCutter({ minSeconds: 4, maxSeconds: 45 });
  for (let i = 0; i < 60; i += 1) c.push(frame(0.08), RATE);
  while (!c.push(frame(0.001), RATE));
  assert.ok(c.carrySeconds >= 0.3 && c.carrySeconds <= 0.5, String(c.carrySeconds));
  c.reset();
  assert.equal(c.carrySeconds, 0);
});
test("a wait before speaking doesn't count as a long stretch of talking", () => {
  assert.deepEqual(cuts([[14, 0.001], [2, 0.08], [0.5, 0.001], [3, 0.08]]), []);
});
test("a new upload starts right away while an earlier one is still busy", async () => {
  const jobs: string[] = [];
  const log: string[] = [];
  const pool = createWorkerPool(2, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      log.push(`start ${job}`);
      await new Promise((r) => setTimeout(r, job === "slow" ? 60 : 5));
      log.push(`end ${job}`);
    }
  });
  jobs.push("slow");
  pool.wake();
  await new Promise((r) => setTimeout(r, 10));
  for (const j of ["question", "third"]) {
    jobs.push(j);
    pool.wake();
  }
  await pool.idle();
  assert.deepEqual(log, ["start slow", "start question", "end question", "start third", "end third", "end slow"]);
});
test("an empty room is dropped and trimmed, faint speech is kept", () => {
  const c = new PauseCutter({ minSeconds: 4, maxSeconds: 45 });
  for (let i = 0; i < 100; i += 1) c.push(frame(0.001), RATE);
  assert.equal(c.silent, true);
  c.push(frame(0.004), RATE);
  assert.equal(c.silent, false);
  assert.ok(Math.abs(c.leadSeconds - 9.6) < 0.01, String(c.leadSeconds));
  c.reset();
  assert.equal(c.leadSeconds, 0);
});
test("small talk and your own questions never trigger help", () => {
  const ask = (text: string, speaker: string | null = "Others") => latestQuestion([{ start_ms: 0, speaker, text }]);
  assert.equal(ask("Hey, how are you today?"), null);
  assert.equal(ask("Can you hear me?"), null);
  assert.equal(ask("What does it cost?", "You"), null);
  assert.equal(ask("Thanks. Why should we pick you over our current tools?"), "Why should we pick you over our current tools?");
  assert.equal(ask("Can you hear me out on the pricing question for a second?"), "Can you hear me out on the pricing question for a second?");
  assert.equal(latestQuestion([{ start_ms: 0, speaker: null, text: "What’s the first-year cost?" }], "What's the first-year cost?"), null);
});
test("the coach runs one at a time, catches up, and rests after a suggestion", async () => {
  let runs = 0;
  let open: () => void = () => undefined;
  const t = createCoachTrigger(async () => {
    runs += 1;
    if (runs === 1) await new Promise<void>((r) => (open = r));
    return runs === 2;
  }, 80);
  t.poke();
  t.poke();
  t.poke();
  assert.equal(runs, 1);
  open();
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(runs, 2); // the missed pokes became one catch-up run
  t.poke();
  await new Promise((r) => setTimeout(r, 20));
  assert.equal(runs, 2); // resting
  await new Promise((r) => setTimeout(r, 90));
  assert.equal(runs, 3);
  t.stop();
});
