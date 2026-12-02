// Records a real session of the local ResolveX app (localhost) with Playwright.
// The microphone is a fake device playing meeting.wav; everything after that —
// transcription, notes, answers, the plan — is produced by the real product.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const ROOT = "/Users/prantik/Desktop/ResolveHQ";
const HERE = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const env = Object.fromEntries(
  fs.readFileSync(path.join(ROOT, ".env.local"), "utf8").split("\n").filter((l) => l.includes("=") && !l.startsWith("#")).map((l) => {
    const i = l.indexOf("=");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")];
  }),
);
const BASE = "http://localhost:3000";
const marks = [];
const t0 = Date.now();
const mark = (name) => { marks.push({ name, t: (Date.now() - t0) / 1000 }); console.log(name, ((Date.now() - t0) / 1000).toFixed(1)); };

const browser = await chromium.launch({
  args: [
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    `--use-file-for-fake-audio-capture=${path.join(HERE, "meeting.wav")}`,
      ],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  recordVideo: { dir: path.join(HERE, "video"), size: { width: 1440, height: 900 } },
  permissions: ["microphone"],
});
const page = await context.newPage();
const pause = (ms) => page.waitForTimeout(ms);
const smoothScroll = async (dy, steps = 24) => { for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await pause(28); } };

try {
  mark("start");
  await page.goto(`${BASE}/login?next=/app/record`);
  await page.fill('input[type="email"]', env.TEST_USER_EMAIL);
  await page.fill('input[type="password"]', env.TEST_USER_PASSWORD);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.waitForURL((u) => u.pathname === "/app/record", { timeout: 30000 });
  await page.waitForLoadState("networkidle");
  // Earlier takes of this demo must not feed the answers: switch them out of memory (nothing is deleted).
  const excluded = await page.evaluate(async () => {
    const r = await fetch("/api/captures?kind=meeting&limit=50");
    const d = await r.json();
    const list = (d.captures ?? d.items ?? []).filter((c) => /^(Halcyon|Meridian|Northwind) renewal$/.test(c.title ?? ""));
    for (const c of list) await fetch(`/api/captures/${c.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ includeInMemory: false }) });
    return list.map((c) => c.title);
  });
  console.log("excluded earlier takes:", excluded.length);
  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.waitForLoadState("networkidle");
  await pause(800);
  mark("record-page");

  await page.getByPlaceholder(/Meeting name/).click();
  await page.keyboard.type("Meridian renewal", { delay: 45 });
  await page.locator("label", { hasText: "told everyone in this meeting" }).locator('input[type="checkbox"]').check();
  await pause(500);
  await page.getByRole("button", { name: /Start recording meeting/ }).click();
  mark("recording");
  await pause(33500); // the conversation is ~31s
  await page.getByRole("button", { name: /Stop & save/ }).click();
  mark("stopped");

  await page.waitForURL(/\/app\/memory\//, { timeout: 60000 });
  mark("memory-page");
  await page.getByText("Decisions", { exact: true }).first().waitFor({ timeout: 240000 });
  await pause(1200);
  mark("notes-ready");
  await smoothScroll(520, 30);
  await pause(2500);
  await smoothScroll(420, 30);
  await pause(2500);
  mark("notes-read");

  await page.goto(`${BASE}/app/ask`);
  await page.waitForLoadState("networkidle");
  const box = page.getByPlaceholder("Ask, or say what to get done…");
  await box.click();
  mark("ask-page");
  await page.keyboard.type("What did we agree with Meridian, and what do I owe them?", { delay: 32 });
  await page.keyboard.press("Enter");
  mark("asked");
  await page.waitForFunction(() => /annual/i.test(document.querySelector("main")?.innerText.split("What did we agree")[1] ?? ""), null, { timeout: 90000 });
  await pause(3500);
  mark("answered");

  await box.click();
  await page.keyboard.type("Draft a follow-up email to Priya with the revised quote, and remind me Friday at 9am to confirm SSO.", { delay: 28 });
  await page.keyboard.press("Enter");
  mark("planned");
  await page.getByRole("button", { name: /^Approve/ }).first().waitFor({ timeout: 90000 });
  await pause(2500);
  mark("plan-ready");
  await smoothScroll(300, 20);
  await pause(1500);

  // Approve only the reminder: it runs inside ResolveX. The email stays a draft for review.
  const reminder = page.locator("li, article, div").filter({ hasText: /Confirm SSO|SSO/ }).filter({ has: page.getByRole("button", { name: /^Approve$/ }) }).last();
  if (await reminder.count()) {
    await reminder.getByRole("button", { name: /^Approve$/ }).click();
    mark("approved-reminder");
    await pause(4500);
  } else {
    mark("no-reminder-button");
    await pause(3000);
  }
  mark("end");
} catch (err) {
  console.error("FAILED:", err.message);
  mark("error");
  await page.screenshot({ path: path.join(HERE, "error.png") });
} finally {
  const video = page.video();
  await context.close();
  await browser.close();
  if (video) fs.renameSync(await video.path(), path.join(HERE, "session.webm"));
  fs.writeFileSync(path.join(HERE, "marks.json"), JSON.stringify(marks, null, 1));
}
