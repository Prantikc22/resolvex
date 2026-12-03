// Captures the mobile web app (the Android app) for store screenshots.
// Reads TEST_USER_EMAIL / TEST_USER_PASSWORD from .env.local. Usage: node scripts/store-shots/capture-web.mjs [baseUrl]
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const env = Object.fromEntries(fs.readFileSync(path.join(root, ".env.local"), "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).replace(/^"|"$/g, "")]));
const base = process.argv[2] ?? "https://www.getresolvex.com";
const out = path.join(root, "android/screenshots/raw");
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 412, height: 892 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.goto(`${base}/login`);
await page.fill('input[type="email"]', env.TEST_USER_EMAIL);
await page.fill('input[type="password"]', env.TEST_USER_PASSWORD);
await page.press('input[type="password"]', "Enter");
await page.waitForURL(/\/(app|onboarding)/, { timeout: 30000 });
// Screenshots greet a person, not "Test".
const rename = await page.evaluate(async () => (await fetch("/api/me", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ fullName: "Maya Rao" }) })).status);
console.log("rename status", rename);

const SHOTS = [["2-today", "/app"], ["4-record", "/app/record"], ["3-ask", "/app/ask"], ["6-tasks", "/app/tasks"], ["5-meeting", "/app/memory"]];
for (const [name, url] of SHOTS) {
  await page.goto(base + url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(out, `${name}.png`) });
}
await browser.close();
console.log("captured →", path.relative(root, out));
