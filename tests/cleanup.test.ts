import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCorrections, cleanDictation } from "../src/lib/text/cleanup";

test("removes fillers and a leading verbal run-up", () => {
  assert.equal(cleanDictation("Um, so, hey Dana, uh, quick update"), "Hey Dana, quick update.");
});

test("'scratch that' replaces just the corrected words", () => {
  assert.equal(
    cleanDictation("We are going to move the launch to Thursday, scratch that, Friday, because design needs a day."),
    "We are going to move the launch to Friday, because design needs a day.",
  );
  assert.equal(cleanDictation("move it to Thursday—scratch that—Friday—so design has time"), "Move it to Friday—so design has time.");
});

test("long corrections drop the previous clause", () => {
  assert.equal(cleanDictation("send it to the whole team scratch that just send it to Priya and Sam today"), "Just send it to Priya and Sam today.");
});

test("spoken punctuation and paragraphs", () => {
  assert.equal(cleanDictation("thanks everyone new paragraph see you friday"), "Thanks everyone\n\nSee you friday.");
  assert.equal(cleanDictation("is the deck ready question mark"), "Is the deck ready?");
  assert.equal(cleanDictation("first point comma second point period"), "First point, second point.");
});

test("personal vocabulary fixes common mishearings", () => {
  const vocabulary = [{ term: "Supabase", sounds_like: ["super base"] }, { term: "Dana", sounds_like: ["Dhana"] }];
  assert.equal(cleanDictation("we store it in super base for Dhana", { vocabulary }), "We store it in Supabase for Dana.");
});

test("keeps meaning words that only look like fillers mid-sentence", () => {
  assert.equal(cleanDictation("I like the new design"), "I like the new design.");
  assert.equal(cleanDictation("it is actually ready"), "It is actually ready.");
});

test("repeated words and lowercase i", () => {
  assert.equal(cleanDictation("i think the the deck is ready"), "I think the deck is ready.");
});

test("applyCorrections leaves text without corrections alone", () => {
  assert.equal(applyCorrections("nothing to fix here"), "nothing to fix here");
});
