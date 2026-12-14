// Captures desktop web-app screens for launch graphics. Reads TEST_USER_* from .env.local.
// Usage: node scripts/store-shots/capture-desktop.mjs [baseUrl] [outDir]
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const env = Object.fromEntries(fs.readFileSync(path.join(root, ".env.local"), "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]));
const base = process.argv[2] ?? "http://localhost:3000";
const out = process.argv[3] ?? path.join(root, "launch/producthunt/raw");
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
// Essential-only privacy choice, so the consent banner doesn't cover the screens.
await ctx.addCookies([{ name: "rx_privacy", value: "v1.essential", url: base }]);
const page = await ctx.newPage();
await page.goto(`${base}/login`);
await page.fill('input[type="email"]', env.TEST_USER_EMAIL);
await page.fill('input[type="password"]', env.TEST_USER_PASSWORD);
await page.press('input[type="password"]', "Enter");
await page.waitForURL(/\/(app|onboarding)/, { timeout: 60000 });
const memory = await page.evaluate(async () => (await (await fetch("/api/captures?limit=5")).json()));
const meeting = (memory.captures ?? []).find((c) => c.kind === "meeting");
const shots = [["today", "/app"], ["tasks", "/app/tasks?tab=actions"], ["memory", "/app/memory"]];
if (meeting) shots.push(["meeting", `/app/memory/${meeting.id}`]);
for (const [name, url] of shots) {
  await page.goto(base + url, { waitUntil: "networkidle" });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(out, `desk-${name}.png`) });
}
await browser.close();
console.log("captured", shots.map((s) => s[0]).join(", "));
