// Bundles the web app's on-device text engine (dictation clean-up, Smart Paste
// transforms, intent routing) for the desktop app, so both use the same code.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const lib = resolve(root, "../src/lib/text");
await build({
  stdin: {
    contents: `export * from "./cleanup"; export * from "./smart-paste"; export { classify } from "./intent";`,
    resolveDir: lib,
    loader: "ts",
  },
  bundle: true,
  platform: "neutral",
  mainFields: ["module", "main"],
  format: "cjs",
  target: "es2022",
  outfile: resolve(root, "src/shared/text.js"),
  logLevel: "warning",
  alias: { "@/lib/text/dates": resolve(lib, "dates.ts") },
  nodePaths: [resolve(root, "../node_modules")],
});
console.log("shared text engine → src/shared/text.js");
