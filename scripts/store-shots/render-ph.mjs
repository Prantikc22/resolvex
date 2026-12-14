// Renders the Product Hunt gallery (1270x760 @2x) and thumbnail from real app screens.
// Needs launch/producthunt/raw/desk-*.png (capture-desktop.mjs) and ios/screenshots/*.png.
// Usage: node scripts/store-shots/render-ph.mjs
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const out = path.join(root, "launch/producthunt");
const img = (p) => `data:image/png;base64,${fs.readFileSync(path.join(root, p)).toString("base64")}`;
const mark = fs.readFileSync(path.join(root, "src/app/icon.svg"), "utf8");

const W = 1270, H = 760;
const phone = (src, { w = 250, x, y, r = 0, z = 2 }) => `
  <div class="phone" style="width:${w}px;left:${x}px;top:${y}px;transform:rotate(${r}deg);z-index:${z}">
    <img src="${src}"><span class="island"></span>
  </div>`;
const browser = (src, { w = 760, x, y, crop = 0.62, z = 1 }) => `
  <div class="browser" style="width:${w}px;left:${x}px;top:${y}px;z-index:${z}">
    <div class="bar"><i></i><i></i><i></i><span>getresolvex.com/app</span></div>
    <div class="shot" style="height:${Math.round(w * (900 / 1440) * crop)}px"><img src="${src}"></div>
  </div>`;
const card = (t, s, icon, color, { x, y, r = 0 }) => `
  <div class="card" style="left:${x}px;top:${y}px;transform:rotate(${r}deg)">
    <span class="ic" style="background:${color}">${icon}</span><span><b>${t}</b><small>${s}</small></span>
  </div>`;
const I = {
  check: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 12.5l4.2 4.2L19 7" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bell: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linejoin="round"/></svg>',
  dot: '<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="6" fill="#fff"/></svg>',
  spark: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" fill="#fff"/></svg>',
  mail: '<svg viewBox="0 0 24 24" width="20" height="20"><rect x="3.5" y="6" width="17" height="12" rx="2" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M4 7l8 6 8-6" stroke="#fff" stroke-width="2.2" fill="none"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="20" height="20"><rect x="5" y="10" width="14" height="10" rx="2.5" stroke="#fff" stroke-width="2.2" fill="none"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#fff" stroke-width="2.2" fill="none"/></svg>',
};

const SLIDES = [
  {
    name: "01-hero", bg: "#0b1220", fg: "#fff",
    left: `<div class="brand">${mark}<span>resolve<em>x</em></span></div>
      <h1>Your second brain<i>for work.</i></h1>
      <p>Records your meetings, remembers everything you say, and does the follow-ups.</p>
      <div class="chips"><span>🎙 Record</span><span>🧠 Remember</span><span>✅ Follow up</span></div>
      <p class="small">Mac · Windows · iPhone · Android · Web, one account</p>`,
    art: browser(img("launch/producthunt/raw/desk-today.png"), { x: 560, y: 150, w: 700 })
      + phone(img("ios/screenshots/2-today.png"), { x: 980, y: 250, w: 230, r: 3 })
      + card("Follow-up sent to Dana", "From your Gmail · just now", I.check, "#16a36a", { x: 520, y: 560, r: -3 }),
  },
  {
    name: "02-features", bg: "#f4f7fc", fg: "#0b1220", wide: true,
    left: `<h1 class="center">Everything you say at work,<i>remembered and done.</i></h1>`,
    art: `<div class="grid"><div class="f"><span class="fi" style="background:#fde2dc">🎙</span><b>Meeting notes</b><small>Record any call or in person. No bot joins.</small></div><div class="f"><span class="fi" style="background:#ffe9c2">💬</span><b>Live call help</b><small>Suggestions when someone asks you a question.</small></div><div class="f"><span class="fi" style="background:#e3ecff">🧠</span><b>AI memory</b><small>Ask anything you've heard. Answers cite the source.</small></div><div class="f"><span class="fi" style="background:#dcefe2">✅</span><b>Follow-ups</b><small>Emails, invites and reminders. You approve.</small></div><div class="f"><span class="fi" style="background:#e3ecff">⌨️</span><b>Dictation</b><small>Hold a key, talk, clean text in any app.</small></div><div class="f"><span class="fi" style="background:#ece6ff">🖥</span><b>Screen assistant</b><small>Ask about what's on your screen when you share it.</small></div><div class="f"><span class="fi" style="background:#ffe9c2">📋</span><b>Smart Paste</b><small>Paste tables, notes and JSON the way the next app wants.</small></div><div class="f"><span class="fi" style="background:#dcefe2">🔔</span><b>Reminders</b><small>On your phone, at the right time.</small></div></div>`,
  },
  {
    name: "03-devices", bg: "#0b1220", fg: "#fff", wide: true,
    left: `<h1 class="center">One account.<i>Every device. One memory.</i></h1>`,
    art: `<div class="hub">
      <div class="core">${mark}<b>Your memory</b><small>one ResolveX account</small></div>
      <div class="dev d1"><b>Mac &amp; Windows</b><small>Dictation in any app · meeting recording with live help · screen assistant · Smart Paste</small></div>
      <div class="dev d2"><b>iPhone</b><small>Record meetings &amp; voice notes · ask · approve follow-ups · reminders</small></div>
      <div class="dev d3"><b>Android</b><small>Record meetings &amp; voice notes · ask · approve follow-ups · reminders</small></div>
      <div class="dev d4"><b>Web</b><small>Everything, in any browser · record a tab's audio · dictation pad</small></div>
      <svg class="lines" viewBox="0 0 1270 560"><path d="M635 280 L300 150 M635 280 L970 150 M635 280 L300 420 M635 280 L970 420" stroke="rgba(143,180,255,.45)" stroke-width="2" stroke-dasharray="6 8" fill="none"/></svg>
      <p class="foot">Record on your phone, ask on your laptop, approve from anywhere. Sign in once; it's all there.</p>
    </div>`,
  },
  {
    name: "04-record", bg: "#b23a22", fg: "#fff",
    left: `<h1>Record any meeting.<i>No bot joins.</i></h1>
      <p>ResolveX records from your own device, so no assistant joins the call as a guest. Zoom, Meet, Teams, Webex or in person. You get the transcript, summary, decisions and action items.</p>`,
    art: browser(img("launch/producthunt/raw/desk-meeting.png"), { x: 560, y: 130, w: 700, crop: 0.7 })
      + phone(img("ios/screenshots/4-record.png"), { x: 1000, y: 300, w: 220, r: 3 })
      + card("Recording · 12:04", "Northwind weekly", I.dot, "#ef4444", { x: 560, y: 590, r: -2 }),
  },
  {
    name: "05-live-help", bg: "#ffb02e", fg: "#0b1220",
    left: `<h1>Help during<i>the call.</i></h1>
      <p>While you record, ResolveX listens for questions aimed at you and suggests what to say, using the conversation so far and your memory. Or tap “Summarise so far”.</p>`,
    art: `<div class="live">
      <div class="lhead"><span class="rec"></span>Recording · Northwind weekly <em>14:22</em></div>
      <div class="lq"><small>Dana asked</small>“Can annual billing include SSO?”</div>
      <div class="ls"><small>You could say</small><p>“Yes, I'm confirming SSO is in the annual plan and will send it with the revised quote by Thursday.”</p><span class="src">From Meridian renewal · Dec 2</span></div>
      <div class="ls"><small>Or</small><p>“Let me check with the team and come back to you Friday.”</p></div>
      <div class="quick"><span>What should I say?</span><span>Summarise so far</span><span>What have I committed to?</span></div>
    </div>`,
  },
  {
    name: "06-ask", bg: "#ffb02e", fg: "#0b1220",
    left: `<h1>Ask anything<i>you've heard.</i></h1>
      <p>“What did Dana want?” Answers come from your own meetings and notes, with the source.</p>`,
    art: phone(img("ios/screenshots/3-ask.png"), { x: 700, y: 70, w: 300, r: -2 })
      + phone(img("ios/screenshots/5-meeting.png"), { x: 950, y: 150, w: 260, r: 4, z: 1 })
      + card("“What did Dana want?”", "Answered from 2 meetings", I.spark, "#1d6bff", { x: 590, y: 520, r: -3 }),
  },
  {
    name: "07-followups", bg: "#1f5c43", fg: "#fff",
    left: `<h1>Follow-ups drafted.<i>You approve.</i></h1>
      <p>Emails, reminders and calendar invites, written from what was said. Sent through your Gmail, Outlook, Calendar, Slack or Todoist, and only after you tap approve.</p>`,
    art: browser(img("launch/producthunt/raw/desk-tasks.png"), { x: 560, y: 150, w: 700, crop: 0.56 })
      + phone(img("ios/screenshots/6-tasks.png"), { x: 1010, y: 300, w: 210, r: 3 })
      + card("Approved", "Recap emailed to Dana", I.mail, "#1d6bff", { x: 560, y: 580, r: -2 }),
  },
  {
    name: "08-dictate", bg: "#1d6bff", fg: "#fff",
    left: `<h1>Talk into<i>any app.</i></h1>
      <p>On Mac and Windows, hold one key and speak. Filler words gone, punctuation in, and clean text lands at your cursor in Mail, Slack, Docs or your editor. Select text and say “make this shorter”.</p>`,
    art: `<div class="dictate">
        <div class="win"><div class="bar"><i></i><i></i><i></i><span>New message</span></div>
          <div class="mail"><p class="to">To: Dana Ruiz</p><p class="sub">Northwind launch</p>
          <p class="body">Hi Dana, quick update: the launch moves to Friday so design gets one more day on onboarding. I'll send the press list by Wednesday.<span class="caret"></span></p></div></div>
        <div class="key"><span>Right ⌥</span><small>hold and talk</small></div>
        <div class="wave">${Array.from({ length: 22 }, (_, i) => `<i style="height:${10 + Math.round(26 * Math.abs(Math.sin(i * 1.7)))}px"></i>`).join("")}</div>
      </div>`,
  },
  {
    name: "09-screen-paste", bg: "#0a4fd6", fg: "#fff",
    left: `<h1>Help with your screen.<i>Paste it smarter.</i></h1>
      <p>On Mac and Windows, select text or share one window and ask: “explain this error”, “reply using last week's notes”. Smart Paste turns a copied table, notes or JSON into what the next app wants.</p>`,
    art: `<div class="sp">
      <div class="ask"><div class="q">Reply to this using what Dana said last week</div>
        <div class="a"><b>Draft reply</b><p>Hi Dana, thanks for the note. As we discussed on Dec 2, the annual plan starts in March and I'll confirm SSO by Friday.</p><span class="src">Sources: Northwind weekly, Meridian renewal</span></div></div>
      <div class="paste"><div class="ph">⌃⌥V Smart Paste</div>
        <div class="opt on">Markdown table</div><div class="opt">Slack message</div><div class="opt">Turn notes into an email</div><div class="opt">Make it shorter</div></div>
    </div>`,
  },
  {
    name: "10-private", bg: "#0b1220", fg: "#fff",
    left: `<h1>Private by design.<i>Free to start.</i></h1>
      <p>Nothing records unless you start it. No background screen capture. Delete or export anything, any time.</p>
      <div class="chips"><span>Free plan, no card</span><span>Pro $19/mo</span><span>getresolvex.com</span></div>`,
    art: browser(img("launch/producthunt/raw/desk-memory.png"), { x: 560, y: 140, w: 680, crop: 0.62 })
      + phone(img("ios/screenshots/2-today.png"), { x: 1010, y: 270, w: 215, r: 3 })
      + card("Private by design", "Delete anything, any time", I.lock, "#16a36a", { x: 560, y: 570, r: -2 }),
  },
];

function html(s) {
  const dark = s.fg === "#fff";
  return `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@500;600;700;800&family=Newsreader:ital,opsz,wght@1,6..72,500&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;background:${s.bg};color:${s.fg};font-family:Geist,system-ui,sans-serif}
.left{position:absolute;left:64px;top:0;bottom:0;width:470px;display:flex;flex-direction:column;justify-content:center;z-index:5}
.brand{display:flex;align-items:center;gap:12px;font-weight:700;font-size:28px;letter-spacing:-.04em;margin-bottom:26px}
.brand svg{width:44px;height:44px}.brand em{font-style:normal;color:${dark ? "#8fb4ff" : "#1d6bff"}}
h1{font-size:60px;line-height:1.02;font-weight:800;letter-spacing:-.045em}
h1 i{display:block;font-family:Newsreader,serif;font-weight:500;letter-spacing:-.02em;font-size:1.1em}
p{margin-top:20px;font-size:21px;line-height:1.4;font-weight:500;opacity:.86}
p.small{font-size:16px;margin-top:18px;opacity:.65}
.chips{display:flex;flex-wrap:wrap;gap:9px;margin-top:24px}
.chips span{border-radius:99px;padding:8px 15px;font-size:16px;font-weight:600;background:${dark ? "rgba(255,255,255,.12)" : "rgba(11,18,32,.08)"};border:1px solid ${dark ? "rgba(255,255,255,.22)" : "rgba(11,18,32,.15)"}}
.phone{position:absolute;border-radius:40px;background:#05070c;padding:7px;box-shadow:0 40px 80px -24px rgba(0,0,0,.6),0 0 0 1.5px rgba(255,255,255,.14)}
.phone img{display:block;width:100%;border-radius:33px}
.island{position:absolute;top:17px;left:50%;transform:translateX(-50%);width:27%;height:20px;background:#000;border-radius:99px}
.browser{position:absolute;border-radius:16px;overflow:hidden;background:#fff;box-shadow:0 40px 90px -30px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.1)}
.bar{display:flex;align-items:center;gap:7px;height:34px;padding:0 14px;background:#eef2f7;color:#64748b;font-size:12.5px;font-weight:500}
.bar i{width:11px;height:11px;border-radius:50%;background:#cbd5e1}.bar i:nth-child(1){background:#ff5f57}.bar i:nth-child(2){background:#febc2e}.bar i:nth-child(3){background:#28c840}
.bar span{margin-left:12px;background:#fff;border-radius:7px;padding:4px 12px}
.shot{overflow:hidden}.shot img{display:block;width:100%}
.card{position:absolute;z-index:6;display:flex;align-items:center;gap:13px;background:#fff;color:#0b1220;border-radius:20px;padding:14px 22px 14px 14px;box-shadow:0 26px 50px -14px rgba(5,10,25,.55);white-space:nowrap}
.card b{display:block;font-size:19px;font-weight:700;letter-spacing:-.02em}.card small{display:block;font-size:14px;color:#5b6577;margin-top:2px;font-weight:500}
.ic{display:grid;place-items:center;width:42px;height:42px;border-radius:13px;flex:none}
.dictate{position:absolute;left:580px;top:120px;width:640px;height:540px}
.win{position:absolute;left:0;top:0;width:640px;border-radius:16px;overflow:hidden;background:#fff;color:#0b1220;box-shadow:0 40px 90px -30px rgba(0,0,0,.55)}
.mail{padding:26px 30px 34px}.mail .to,.mail .sub{font-size:15px;color:#64748b;padding-bottom:10px;border-bottom:1px solid #e2e8f0;margin:0 0 12px;opacity:1}
.mail .sub{color:#0b1220;font-weight:600}.mail .body{font-size:19px;line-height:1.55;color:#0b1220;opacity:1;margin-top:16px}
.caret{display:inline-block;width:2.5px;height:22px;background:#1d6bff;vertical-align:-4px;margin-left:2px}
.key{position:absolute;left:30px;top:385px;width:200px;height:120px;border-radius:24px;background:#fff;color:#0b1220;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 10px 0 #c7d3e6,0 30px 60px -20px rgba(0,0,0,.5)}
.key span{font-size:34px;font-weight:700;letter-spacing:-.03em}.key small{font-size:14px;color:#64748b;margin-top:4px;font-weight:600}
.wave{position:absolute;left:270px;top:420px;display:flex;align-items:center;gap:6px;height:60px;background:#0b1220;border-radius:99px;padding:0 24px}
.wave i{width:5px;border-radius:9px;background:#8fb4ff}

.top{position:absolute;left:0;right:0;top:56px;text-align:center;z-index:5}
.top h1{font-size:52px}.top h1 i{display:inline;margin-left:12px}
.grid{position:absolute;left:70px;right:70px;top:200px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.f{background:#fff;border-radius:22px;padding:24px 22px;box-shadow:0 18px 40px -26px rgba(11,18,32,.35);border:1px solid #e2e8f0;min-height:220px}
.fi{display:grid;place-items:center;width:54px;height:54px;border-radius:16px;font-size:28px}
.f b{display:block;margin-top:18px;font-size:22px;letter-spacing:-.03em}.f small{display:block;margin-top:8px;font-size:16px;line-height:1.4;color:#475569;font-weight:500}
.hub{position:absolute;inset:150px 0 0 0}
.lines{position:absolute;left:0;top:0;width:1270px;height:560px}
.core{position:absolute;left:515px;top:180px;width:240px;height:200px;border-radius:30px;background:#1d6bff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 30px 70px -20px rgba(29,107,255,.7);z-index:2}
.core svg{width:62px;height:62px;filter:brightness(1.6)}.core b{margin-top:12px;font-size:24px;letter-spacing:-.03em}.core small{font-size:15px;opacity:.8;margin-top:2px}
.dev{position:absolute;width:350px;background:#151e31;border:1px solid rgba(255,255,255,.16);border-radius:22px;padding:20px 22px;z-index:2}
.dev b{font-size:22px;letter-spacing:-.02em}.dev small{display:block;margin-top:6px;font-size:15.5px;line-height:1.45;color:#c7d6f5;font-weight:500}
.d1{left:80px;top:60px}.d2{right:80px;top:60px}.d3{left:80px;top:330px}.d4{right:80px;top:330px}
.foot{position:absolute;left:0;right:0;top:500px;text-align:center;font-size:19px;opacity:.75;margin:0}
.live{position:absolute;left:600px;top:135px;width:600px;background:#0b1220;color:#fff;border-radius:26px;padding:26px;box-shadow:0 40px 90px -30px rgba(0,0,0,.6)}
.lhead{display:flex;align-items:center;gap:10px;font-size:15px;color:#c7d6f5;font-weight:600}.lhead em{margin-left:auto;font-style:normal;font-variant-numeric:tabular-nums}
.rec{width:11px;height:11px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 5px rgba(239,68,68,.25)}
.lq{margin-top:18px;background:rgba(255,255,255,.08);border-radius:16px;padding:16px 18px;font-size:20px;font-weight:600}
.lq small,.ls small{display:block;font-size:13px;font-weight:600;color:#8fb4ff;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
.ls{margin-top:12px;background:#fff;color:#0b1220;border-radius:16px;padding:16px 18px}.ls p{margin:0;font-size:18px;line-height:1.45;opacity:1}
.ls small{color:#1d6bff}.src{display:block;margin-top:8px;font-size:13px;color:#64748b;font-weight:500}
.quick{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.quick span{border:1px solid rgba(255,255,255,.25);border-radius:99px;padding:7px 13px;font-size:14px;font-weight:600}
.sp{position:absolute;left:590px;top:120px;width:630px;height:600px}
.ask{position:absolute;left:0;top:0;width:470px;background:#fff;color:#0b1220;border-radius:24px;padding:22px;box-shadow:0 40px 90px -30px rgba(0,0,0,.55)}
.ask .q{background:#0b1220;color:#fff;border-radius:16px;padding:13px 16px;font-size:16px;font-weight:600}
.ask .a{margin-top:14px}.ask .a b{font-size:14px;color:#1d6bff;text-transform:uppercase;letter-spacing:.06em}.ask .a p{margin-top:6px;font-size:17px;line-height:1.5;opacity:1}
.paste{position:absolute;right:0;top:300px;width:300px;background:#0b1220;color:#fff;border-radius:22px;padding:18px;box-shadow:0 40px 90px -30px rgba(0,0,0,.6)}
.ph{font-size:14px;font-weight:700;color:#8fb4ff;margin-bottom:10px}
.opt{padding:11px 14px;border-radius:12px;font-size:16px;font-weight:600;color:#c7d6f5}.opt.on{background:#1d6bff;color:#fff}
</style></head><body>
<div class="${s.wide ? "top" : "left"}">${s.left}</div>
${s.art}
</body></html>`;
}

const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
fs.mkdirSync(path.join(out, "gallery"), { recursive: true });
for (const s of SLIDES) {
  await page.setContent(html(s), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(out, "gallery", `${s.name}.png`) });
}
// Thumbnail: the app icon at 240x240.
const t = await b.newPage({ viewport: { width: 240, height: 240 }, deviceScaleFactor: 1 });
await t.setContent(`<body style="margin:0"><img src="${img("public/icons/icon-512.png")}" style="width:240px;height:240px;display:block"></body>`);
await t.screenshot({ path: path.join(out, "thumbnail.png") });
await b.close();
console.log("rendered →", path.relative(root, out));
