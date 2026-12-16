import { test } from "node:test";
import assert from "node:assert/strict";
import { appsumoSignature, verifyAppsumoSignature } from "../src/lib/appsumo-signature";

// The known example from https://docs.licensing.appsumo.com/webhook/webhook__security.html
const KEY = "c73455d8-0f64-4354-bd64-1f454a227104";
const TS = "1625165884119";
const BODY = Buffer.from('{"license_key":"3794577c-3dbc-11ec-9bbc-0242ac130002","event":"purchase","event_timestamp":1625165884119,"created_at":1625165884100,"license_status":"inactive","tier":1,"extra":{"reason":"Purchased by customer"}}');
const SIG = "461692dfb71bd544a78f38c5896886a7c3326611d55d15dc5f5231c6a377e5c3";

test("signs exactly like AppSumo's published example", () => {
  assert.equal(appsumoSignature(KEY, TS, BODY), SIG);
});

test("accepts a correct signature inside the 5-minute window", () => {
  assert.equal(verifyAppsumoSignature(KEY, BODY, TS, SIG, Number(TS) + 60_000), true);
  assert.equal(verifyAppsumoSignature(KEY, BODY, TS, SIG.toUpperCase(), Number(TS) - 60_000), true);
});

test("refuses old, future, forged and unkeyed requests", () => {
  assert.equal(verifyAppsumoSignature(KEY, BODY, TS, SIG, Number(TS) + 10 * 60_000), false);
  assert.equal(verifyAppsumoSignature(KEY, BODY, TS, SIG, Number(TS) - 6 * 60_000), false);
  assert.equal(verifyAppsumoSignature("another-key", BODY, TS, SIG, Number(TS)), false);
  assert.equal(verifyAppsumoSignature(KEY, Buffer.from(BODY.toString() + " "), TS, SIG, Number(TS)), false);
  assert.equal(verifyAppsumoSignature(undefined, BODY, TS, SIG, Number(TS)), false);
  assert.equal(verifyAppsumoSignature("", BODY, TS, SIG, Number(TS)), false);
  assert.equal(verifyAppsumoSignature(KEY, BODY, "abc", SIG, Number(TS)), false);
  assert.equal(verifyAppsumoSignature(KEY, BODY, TS, "nothex", Number(TS)), false);
});
