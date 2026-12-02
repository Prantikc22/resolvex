import assert from "node:assert/strict";
import { test } from "node:test";
import { applyLocalTransform, appContext, detectKind, parseDelimited, suggestTransforms, transforms } from "../src/lib/text/smart-paste";

const TSV = "team\ttickets\ndesign\t12\nbackend\t27";

test("detects clipboard content", () => {
  assert.equal(detectKind(TSV), "table");
  assert.equal(detectKind('{"a":1,"b":[1,2]}'), "json");
  assert.equal(detectKind("https://a.com\nhttps://b.com"), "urls");
  assert.equal(detectKind("Short title"), "short");
  assert.equal(detectKind("This is a longer piece of prose that someone copied from an email thread about launch timing."), "prose");
});

test("tables become markdown, aligned or CSV", () => {
  assert.equal(applyLocalTransform("markdown_table", TSV), "| team | tickets |\n| --- | --- |\n| design | 12 |\n| backend | 27 |");
  assert.match(applyLocalTransform("aligned_table", TSV)!, /^```\nteam\s+tickets\n-+\s+-+\ndesign\s+12/);
  assert.equal(applyLocalTransform("csv", TSV), "team,tickets\ndesign,12\nbackend,27");
});

test("parses quoted CSV and markdown tables", () => {
  assert.deepEqual(parseDelimited('name,note\n"Ruiz, Dana","said ""yes"""'), [["name", "note"], ["Ruiz, Dana", 'said "yes"']]);
  assert.deepEqual(parseDelimited("| a | b |\n|---|---|\n| 1 | 2 |"), [["a", "b"], ["1", "2"]]);
});

test("structural text transforms", () => {
  assert.equal(applyLocalTransform("bullets", "One thing. Two things. Three."), "- One thing\n- Two things\n- Three");
  assert.equal(applyLocalTransform("unwrap", "a hard\nwrapped line\n\nnext para"), "a hard wrapped line\n\nnext para");
  assert.equal(applyLocalTransform("json_pretty", '{"a":1}'), '{\n  "a": 1\n}');
  assert.equal(applyLocalTransform("json_pretty", "not json"), null);
  assert.equal(applyLocalTransform("title_case", "the state of the art"), "The State of the Art");
  assert.equal(applyLocalTransform("dedupe_lines", "a\nb\nA\nc"), "a\nb\nc");
  assert.equal(applyLocalTransform("extract_emails", "mail a@b.co and c@d.io or a@b.co"), "a@b.co\nc@d.io");
});

test("cloud transforms are never applied locally", () => {
  for (const t of Object.values(transforms).filter((x) => !x.local)) assert.equal(applyLocalTransform(t.id, "text"), null);
});

test("suggestions depend on the target app", () => {
  assert.equal(appContext("Slack"), "chat");
  assert.equal(appContext("Google Chrome — Gmail"), "email");
  assert.equal(suggestTransforms(TSV, "Slack")[0], "aligned_table");
  assert.equal(suggestTransforms("Notes from the call: we agreed to push the audit to the week of Sep 21 because finance needs docs.", "Mail")[0], "email");
});
