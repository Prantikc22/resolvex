import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const main = "android/app/src/main/";

test("the Android app may share its splash image with Chrome, or it crashes on launch", () => {
  const manifest = readFileSync(main + "AndroidManifest.xml", "utf8");
  assert.match(manifest, /FILE_PROVIDER_AUTHORITY/);
  assert.match(readFileSync(main + "res/xml/filepaths.xml", "utf8"), /<files-path[^>]*path="twa_splash\/"/);
});
