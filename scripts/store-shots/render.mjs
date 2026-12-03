// Renders App Store / Play Store marketing screenshots: bold colour, a clear headline,
// the real app screen in a phone frame, and floating "moment" cards.
// Usage: node scripts/store-shots/render.mjs <platform: ios|android>
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const platform = process.argv[2] ?? "ios";
const shotDir = platform === "ios" ? path.join(root, "ios/screenshots") : path.join(root, "android/screenshots/raw");
const outRoot = platform === "ios" ? path.join(root, "ios/screenshots/store") : path.join(root, "android/screenshots/store");

const SLIDES = [
  { file: "2-today", bg: "#0b1220", fg: "#fff", brand: true,
    title: "Your second brain", accent: "for work.",
    sub: "Records your meetings, remembers everything and does the follow-ups.",
    chips: ["🎙 Record", "🧠 Remember", "✅ Follow up"],
    cards: [
      { t: "Follow-up sent to Dana", s: "From your Gmail · just now", icon: "check", x: -18, y: platform === "ios" ? 69 : 63, r: -4 },
      { t: "Call Dana", s: "Reminder · Friday 9:00 AM", icon: "bell", x: 52, y: platform === "ios" ? 83 : 79, r: 3 },
    ] },
  { file: "4-record", bg: "#b23a22", fg: "#fff",
    title: "Record any meeting.", accent: "No bot joins.",
    sub: "Zoom, Meet, Teams or in person. Notes in seconds.",
    cards: [ { t: "Recording · 12:04", s: "Northwind weekly", icon: "dot", x: 48, y: 48, r: 3 } ] },
  { file: "5-meeting", bg: "#1f5c43", fg: "#fff",
    title: "Notes that", accent: "write themselves.",
    sub: "Summary, decisions and every promise, with the moment it was said.",
    cards: [
      { t: "Decision saved", s: "Annual plan from March", icon: "check", x: -16, y: 58, r: -3 },
      { t: "You promised", s: "Revised quote by Thursday", icon: "flag", x: 50, y: 74, r: 3 } ] },
  { file: "3-ask", bg: "#ffb02e", fg: "#0b1220",
    title: "Ask anything", accent: "you've heard.",
    sub: "Answers from your own meetings and notes, with the source.",
    cards: [ { t: "“What did Dana want?”", s: "Answered from 2 meetings", icon: "spark", x: -14, y: 50, r: -3 } ] },
  { file: "6-tasks", bg: "#0a4fd6", fg: "#fff",
    title: "Follow-ups done", accent: "in one tap.",
    sub: "Emails, reminders and invites. Nothing goes out until you approve.",
    cards: [ { t: "Approved", s: "Recap emailed to Dana", icon: "check", x: 50, y: 56, r: 3 } ] },
  { file: "1-welcome", bg: "#0b1220", fg: "#fff",
    title: "Private by design.", accent: "Free to start.",
    sub: "Nothing records unless you start it. Works on iPhone, Android, Mac, Windows and the web.",
    cards: [ { t: "Your data stays yours", s: "Delete anything, any time", icon: "lock", x: -14, y: 62, r: -3 } ] },
];

const ICONS = {
  check: '<path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linejoin="round"/>',
  dot: '<circle cx="12" cy="12" r="6" fill="currentColor"/>',
  flag: '<path d="M6 21V4m0 1h11l-2 4 2 4H6" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linejoin="round"/>',
  spark: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" fill="currentColor"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2.5" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.2" fill="none"/>',
};
const ICON_BG = { check: "#16a36a", bell: "#1d6bff", dot: "#ef4444", flag: "#f59e0b", spark: "#1d6bff", lock: "#0b1220" };

const mark = fs.readFileSync(path.join(root, "src/app/icon.svg"), "utf8");

function html(s, W, H, img) {
  const cards = s.cards.map((c) => `
    <div class="card" style="${c.x < 0 ? "left" : "right"}:${W * 0.035}px;top:${c.y}%;transform:rotate(${c.r}deg)">
      <span class="ic" style="background:${ICON_BG[c.icon]}"><svg viewBox="0 0 24 24" width="20" height="20" style="color:#fff">${ICONS[c.icon]}</svg></span>
      <span><b>${c.t}</b><small>${c.s}</small></span>
    </div>`).join("");
  const dark = s.fg === "#fff";
  return `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@500;600;700;800&family=Newsreader:ital,opsz,wght@1,6..72,500&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;background:${s.bg};color:${s.fg};font-family:Geist,system-ui,sans-serif;position:relative}
.glow{position:absolute;inset:auto -20% -30% -20%;height:70%;background:radial-gradient(closest-side,${dark ? "rgba(255,255,255,.14)" : "rgba(255,255,255,.45)"},transparent);pointer-events:none}
.top{position:absolute;left:30px;right:30px;top:${H * 0.065}px}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:22px;letter-spacing:-.03em;margin-bottom:22px}
.brand svg{width:34px;height:34px}
h1{font-size:${W * 0.105}px;line-height:1.02;font-weight:800;letter-spacing:-.045em}
h1 i{display:block;font-family:Newsreader,serif;font-weight:500;letter-spacing:-.02em;font-size:1.08em}
p{margin-top:16px;font-size:${W * 0.043}px;line-height:1.35;opacity:.86;max-width:92%;font-weight:500}
.phone{position:absolute;left:50%;transform:translateX(-50%);top:${H * (s.brand ? 0.47 : 0.385)}px;width:${W * 0.78}px;border-radius:${W * 0.11}px;background:#05070c;padding:${W * 0.022}px;box-shadow:0 40px 80px -20px rgba(0,0,0,.55),0 0 0 2px rgba(255,255,255,.12)}
.phone img{display:block;width:100%;border-radius:${W * 0.09}px}
.island{position:absolute;top:${W * 0.045}px;left:50%;transform:translateX(-50%);width:${platform === "ios" ? "28%" : `${W * 0.04}px`};height:${platform === "ios" ? W * 0.07 : W * 0.04}px;background:#000;border-radius:99px}
.card{position:absolute;display:flex;align-items:center;gap:12px;background:#fff;color:#0b1220;border-radius:20px;padding:13px 18px 13px 13px;box-shadow:0 24px 50px -14px rgba(5,10,25,.5);white-space:nowrap;z-index:3}
.card b{display:block;font-size:17px;font-weight:700;letter-spacing:-.02em}
.card small{display:block;font-size:13px;color:#5b6577;margin-top:2px;font-weight:500}
.chips{display:flex;gap:8px;margin-top:18px}
.chips span{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.28);border-radius:99px;padding:7px 13px;font-size:${W * 0.034}px;font-weight:600;white-space:nowrap}
.ic{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;flex:none}
</style></head><body>
<div class="glow"></div>
<div class="top">
  ${s.brand ? `<div class="brand">${mark.replace("<svg", '<svg')}<span>resolve<span style="color:${dark ? "#bcd3ff" : "#1d6bff"}">x</span></span></div>` : ""}
  <h1>${s.title}<i>${s.accent}</i></h1>
  <p>${s.sub}</p>
  ${s.chips ? `<div class="chips">${s.chips.map((c) => `<span>${c}</span>`).join("")}</div>` : ""}
</div>
<div class="phone"><img src="data:image/png;base64,${img}"><div class="island"></div></div>
${cards}
</body></html>`;
}

const SIZES = platform === "ios"
  ? [{ dir: "6.9", W: 440, H: 956 }, { dir: "6.3", W: 402, H: 874 }]
  : [{ dir: "phone", W: 360, H: 720, clipH: 640 }];

const browser = await chromium.launch();
for (const size of SIZES) {
  const out = path.join(outRoot, size.dir);
  fs.mkdirSync(out, { recursive: true });
  const page = await browser.newPage({ viewport: { width: size.W, height: size.H }, deviceScaleFactor: 3 });
  for (const [i, s] of SLIDES.entries()) {
    const src = path.join(shotDir, `${s.file}.png`);
    if (!fs.existsSync(src)) { console.warn("missing", src); continue; }
    await page.setContent(html(s, size.W, size.H, fs.readFileSync(src).toString("base64")), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // Play wants 9:16: lay out tall, then trim the bottom (the phone already runs off the edge).
    await page.screenshot({ path: path.join(out, `${i + 1}-${s.file.replace(/^\d-/, "")}.png`), clip: { x: 0, y: 0, width: size.W, height: size.clipH ?? size.H } });
  }
  await page.close();
}
await browser.close();
console.log("rendered →", path.relative(root, outRoot));
