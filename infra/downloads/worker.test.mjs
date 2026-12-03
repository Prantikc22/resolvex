import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "./worker.mjs";

const content = "0123456789";
function fixture() {
  let reads = 0;
  const env = { DOWNLOADS: {
    async head() { return { size: content.length, httpEtag: '"release-1"', uploaded: new Date("2026-12-03T00:00:00Z") }; },
    async get(_key, options) {
      reads++;
      const range = options?.range;
      return { body: range ? content.slice(range.offset, range.offset + range.length) : content };
    },
  } };
  return { env, reads: () => reads };
}
function request(options) { return new Request("https://downloads.example/ResolveX-Setup.exe", options); }

test("downloads stream as attachments and HEAD avoids reading the body", async () => {
  const f = fixture();
  const head = await worker.fetch(request({ method: "HEAD" }), f.env);
  assert.equal(head.status, 200);
  assert.equal(head.headers.get("content-length"), "10");
  assert.match(head.headers.get("content-disposition"), /attachment.*ResolveX-Setup.exe/);
  assert.equal(await head.text(), "");
  assert.equal(f.reads(), 0);
  const download = await worker.fetch(request(), f.env);
  assert.equal(download.status, 200);
  assert.equal(await download.text(), content);
});

test("resumed, open-ended, and suffix downloads have correct byte ranges", async () => {
  for (const [range, expected, span] of [["bytes=2-5", "2345", "2-5"], ["bytes=7-", "789", "7-9"], ["bytes=-3", "789", "7-9"]]) {
    const response = await worker.fetch(request({ headers: { Range: range } }), fixture().env);
    assert.equal(response.status, 206);
    assert.equal(response.headers.get("content-range"), `bytes ${span}/10`);
    assert.equal(response.headers.get("content-length"), String(expected.length));
    assert.equal(await response.text(), expected);
  }
});

test("out-of-bounds ranges return 416 and stale If-Range restarts downloads", async () => {
  const invalid = await worker.fetch(request({ headers: { Range: "bytes=10-" } }), fixture().env);
  assert.equal(invalid.status, 416);
  assert.equal(invalid.headers.get("content-range"), "bytes */10");
  const restart = await worker.fetch(request({ headers: { Range: "bytes=7-", "If-Range": '"old-release"' } }), fixture().env);
  assert.equal(restart.status, 200);
  assert.equal(await restart.text(), content);
});

test("conditional requests avoid downloading unchanged files", async () => {
  const f = fixture();
  const response = await worker.fetch(request({ headers: { "If-None-Match": 'W/"release-1"' } }), f.env);
  assert.equal(response.status, 304);
  assert.equal(f.reads(), 0);
});

test("uploads and access to other bucket objects are rejected", async () => {
  assert.equal((await worker.fetch(request({ method: "PUT", body: "untrusted" }), fixture().env)).status, 405);
  assert.equal((await worker.fetch(new Request("https://downloads.example/private.txt"), fixture().env)).status, 404);
});
