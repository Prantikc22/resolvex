import assert from "node:assert/strict";
import { test } from "node:test";
import { parseWhen, stripWhen, timeZoneOffsetMinutes, zonedTimeToUtc } from "../src/lib/text/dates";
import { classify, searchTerms } from "../src/lib/text/intent";

// Monday 30 Nov 2026, 10:00 UTC
const NOW = new Date("2026-11-30T10:00:00Z");

test("time zone offsets and wall-clock conversion", () => {
  assert.equal(timeZoneOffsetMinutes("Asia/Kolkata", NOW), 330);
  assert.equal(timeZoneOffsetMinutes("America/New_York", NOW), -300);
  assert.equal(zonedTimeToUtc(2026, 12, 4, 9, 0, "Asia/Kolkata").toISOString(), "2026-12-04T03:30:00.000Z");
  // Across a DST change (US spring forward 2027-03-14)
  assert.equal(zonedTimeToUtc(2027, 3, 15, 9, 0, "America/New_York").toISOString(), "2027-03-15T13:00:00.000Z");
});

test("'Friday' resolves to the coming Friday at 9am local", () => {
  const when = parseWhen("call Dana on Friday", { timeZone: "Asia/Kolkata", now: NOW });
  assert.ok(when);
  assert.equal(when.date.toISOString(), "2026-12-04T03:30:00.000Z");
  assert.equal(when.hasTime, false);
  assert.equal(stripWhen("call Dana on Friday", when), "call Dana");
});

test("explicit times are respected in the user's zone", () => {
  const when = parseWhen("tomorrow at 3pm", { timeZone: "America/New_York", now: NOW });
  assert.equal(when?.date.toISOString(), "2026-12-01T20:00:00.000Z");
  assert.equal(when?.hasTime, true);
});

test("local intent routing avoids AI calls for simple commands", () => {
  const r = classify("Remind me to send the contract tomorrow at 10am", "UTC", NOW);
  assert.equal(r.type, "reminder");
  if (r.type === "reminder") {
    assert.equal(r.title, "Send the contract");
    assert.equal(r.when?.date.toISOString(), "2026-12-01T10:00:00.000Z");
  }
  assert.equal(classify("add a task to review the Q3 deck", "UTC", NOW).type, "task");
  assert.equal(classify("make this shorter").type, "rewrite");
  assert.equal(classify("What did we decide about pricing last week?").type, "question");
  assert.equal(classify("Summarize today's meeting, draft a follow-up email and remind me to call her Friday").type, "plan");
});

test("search terms drop stop words", () => {
  assert.deepEqual(searchTerms("What did we decide about the Northwind launch?"), ["decide", "northwind", "launch"]);
});

import { latestQuestion } from "../src/lib/text/live";

test("live coach only triggers on a new question from someone else", () => {
  const segs = [
    { speaker: "You", text: "We can ship Friday. Does that work for you?" },
    { speaker: "Others", text: "Probably. What would the discount be for an annual plan?" },
  ];
  assert.equal(latestQuestion(segs), "What would the discount be for an annual plan?");
  assert.equal(latestQuestion(segs, "What would the discount be for an annual plan?"), null);
  assert.equal(latestQuestion([{ speaker: "You", text: "Any questions?" }]), null);
  assert.equal(latestQuestion([{ speaker: "Others", text: "Okay, sounds good." }]), null);
});
