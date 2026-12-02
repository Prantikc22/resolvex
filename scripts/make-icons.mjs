// Renders every ResolveX icon from the shared mark geometry (src/components/brand/mark.ts):
// favicon, Apple touch icon, PWA icons, macOS .icns, Windows .ico, iOS AppIcon, Android launcher icons.
// Usage: node scripts/make-icons.mjs   (Playwright Chromium; macOS for sips/iconutil)
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = fs.readFileSync(path.join(ROOT, "src/components/brand/mark.ts"), "utf8");
const pick = (n) => src.match(new RegExp(`${n} =\\s*"([^"]+)"`))[1];
const OUTER = pick("MARK_OUTER");
const STAR = pick("MARK_STAR");
const FOLDS = [...src.matchAll(/^\s+"(M[^"]+)",$/gm)].map((m) => m[1]);

const mark = (size, id = "a") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${size}" height="${size}">
<defs><linearGradient id="g${id}" x1="9" y1="7" x2="40" y2="42" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#cfe4ff"/><stop offset="0.42" stop-color="#4f93ff"/><stop offset="1" stop-color="#0a4fd8"/></linearGradient>
<mask id="m${id}"><rect width="48" height="48" fill="white"/><path d="${STAR}" fill="black"/></mask><clipPath id="c${id}"><path d="${OUTER}"/></clipPath></defs>
<g mask="url(#m${id})" clip-path="url(#c${id})"><path d="${OUTER}" fill="url(#g${id})"/>${FOLDS.map((d, i) => `<path d="${d}" fill="${i % 2 ? "#ffffff" : "#06307f"}" opacity="${i % 2 ? 0.18 : 0.16}"/>`).join("")}</g></svg>`;

// plate: "mac" = rounded white squircle with margin; "full" = full-bleed white square; "none" = transparent
const page = (plate, markFrac) => `<!doctype html><html><body style="margin:0;background:transparent">
<div style="width:1024px;height:1024px;display:grid;place-items:center">
  <div style="width:${plate === "mac" ? 824 : 1024}px;height:${plate === "mac" ? 824 : 1024}px;border-radius:${plate === "mac" ? 185 : 0}px;
    background:${plate === "none" ? "transparent" : "linear-gradient(180deg,#ffffff 0%,#f1f6ff 100%)"};
    ${plate === "mac" ? "box-shadow:0 18px 40px rgba(11,18,32,.25), inset 0 0 0 1px rgba(11,18,32,.06);" : ""}
    display:grid;place-items:center">${mark(Math.round(1024 * markFrac))}</div>
</div></body></html>`;

const tmp = fs.mkdtempSync(path.join(fs.realpathSync("/tmp"), "rx-icons-"));
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1024, height: 1024 } });
const shots = { mac: ["mac", 0.62, true], full: ["full", 0.68, false], maskable: ["full", 0.52, false], transparent: ["none", 0.92, true] };
for (const [name, [plate, frac, alpha]] of Object.entries(shots)) {
  await tab.setContent(page(plate, frac));
  await tab.screenshot({ path: path.join(tmp, `${name}.png`), omitBackground: alpha });
}
await browser.close();

const sips = (input, size, out, fmt = "png") => execFileSync("sips", ["-s", "format", fmt, "-z", String(size), String(size), input, "--out", out], { stdio: "ignore" });
const ensure = (d) => fs.mkdirSync(d, { recursive: true });

// --- Web
fs.writeFileSync(path.join(ROOT, "src/app/icon.svg"), mark(48, "f"));
sips(path.join(tmp, "full.png"), 180, path.join(ROOT, "src/app/apple-icon.png"));
ensure(path.join(ROOT, "public/icons"));
sips(path.join(tmp, "full.png"), 192, path.join(ROOT, "public/icons/icon-192.png"));
sips(path.join(tmp, "full.png"), 512, path.join(ROOT, "public/icons/icon-512.png"));
sips(path.join(tmp, "maskable.png"), 512, path.join(ROOT, "public/icons/maskable-512.png"));
sips(path.join(tmp, "transparent.png"), 512, path.join(ROOT, "public/icons/mark-512.png"));

// --- macOS .icns
const iconset = path.join(tmp, "icon.iconset");
ensure(iconset);
for (const s of [16, 32, 128, 256, 512]) {
  sips(path.join(tmp, "mac.png"), s, path.join(iconset, `icon_${s}x${s}.png`));
  sips(path.join(tmp, "mac.png"), s * 2, path.join(iconset, `icon_${s}x${s}@2x.png`));
}
ensure(path.join(ROOT, "desktop/build"));
execFileSync("iconutil", ["-c", "icns", iconset, "-o", path.join(ROOT, "desktop/build/icon.icns")]);
fs.copyFileSync(path.join(tmp, "mac.png"), path.join(ROOT, "desktop/build/icon.png"));

// --- Windows .ico (PNG-compressed entries, 16–256)
const icoSizes = [16, 24, 32, 48, 64, 128, 256];
const pngs = icoSizes.map((s) => { const f = path.join(tmp, `ico-${s}.png`); sips(path.join(tmp, "full.png"), s, f); return fs.readFileSync(f); });
const header = Buffer.alloc(6); header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
let offset = 6 + 16 * pngs.length;
const entries = pngs.map((buf, i) => {
  const e = Buffer.alloc(16); const s = icoSizes[i];
  e.writeUInt8(s >= 256 ? 0 : s, 0); e.writeUInt8(s >= 256 ? 0 : s, 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3);
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(buf.length, 8); e.writeUInt32LE(offset, 12);
  offset += buf.length; return e;
});
fs.writeFileSync(path.join(ROOT, "desktop/build/icon.ico"), Buffer.concat([header, ...entries, ...pngs]));

// --- iOS (single 1024, no alpha)
const iosDir = path.join(ROOT, "ios/ResolveX/ResolveX/Assets.xcassets/AppIcon.appiconset");
if (fs.existsSync(path.dirname(iosDir))) {
  sips(path.join(tmp, "full.png"), 1024, path.join(tmp, "ios.jpg"), "jpeg");
  execFileSync("sips", ["-s", "format", "png", path.join(tmp, "ios.jpg"), "--out", path.join(iosDir, "AppIcon-1024.png")], { stdio: "ignore" });
}

// --- Android launcher icons (legacy + adaptive foreground)
const res = path.join(ROOT, "android/app/src/main/res");
if (fs.existsSync(path.join(ROOT, "android"))) {
  const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, m] of Object.entries(dens)) {
    ensure(path.join(res, `mipmap-${d}`));
    sips(path.join(tmp, "full.png"), Math.round(48 * m), path.join(res, `mipmap-${d}`, "ic_launcher.png"));
    sips(path.join(tmp, "maskable.png"), Math.round(108 * m), path.join(res, `mipmap-${d}`, "ic_launcher_foreground.png"));
  }
  ensure(path.join(res, "drawable"));
  sips(path.join(tmp, "transparent.png"), 288, path.join(res, "drawable", "splash_mark.png"));
}
console.log("icons written");
