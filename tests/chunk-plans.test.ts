import assert from "node:assert/strict";
import { test } from "node:test";
import { chunkSegments, chunkText, formatTimestamp, normaliseKey } from "../src/lib/text/chunk";
import { limitsFor, plans } from "../src/lib/plans";

test("chunks keep timestamps and speakers", () => {
  const chunks = chunkSegments(
    [
      { start_ms: 0, speaker: "You", text: "a".repeat(500) },
      { start_ms: 30_000, speaker: "You", text: "b".repeat(500) },
      { start_ms: 60_000, speaker: "Others", text: "c".repeat(100) },
    ],
    900,
  );
  assert.equal(chunks.length, 2);
  assert.equal(chunks[0].start_ms, 0);
  assert.equal(chunks[0].speaker, "You");
  assert.equal(chunks[1].start_ms, 60_000);
});

test("long plain text is bounded", () => {
  const chunks = chunkText("word ".repeat(2000));
  assert.ok(chunks.length > 5);
  assert.ok(chunks.every((c) => c.content.length < 2000));
});

test("helpers", () => {
  assert.equal(formatTimestamp(65_000), "1:05");
  assert.equal(formatTimestamp(3_725_000), "1:02:05");
  assert.equal(normaliseKey("  Dana  Ruiz!! "), "dana ruiz");
});

test("plans: one paid plan, bounded usage, overridable", () => {
  assert.equal(plans.pro.priceUsd, 19);
  assert.equal(plans.pro.limits.voice_seconds, 600 * 60);
  for (const plan of Object.values(plans)) for (const v of Object.values(plan.limits)) assert.ok(Number.isFinite(v) && v > 0);
  assert.equal(limitsFor("free", { ai_requests: 999 }).ai_requests, 999);
});
