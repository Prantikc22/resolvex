// Submits every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver;
// Bing results also power ChatGPT search, Copilot and DuckDuckGo).
// Usage: node scripts/indexnow.mjs   — needs INDEXNOW_KEY in .env.local and
// public/<key>.txt deployed.
import fs from "node:fs";

const env = Object.fromEntries(fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n").filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim()]));
const key = env.INDEXNOW_KEY;
if (!key) throw new Error("INDEXNOW_KEY missing in .env.local");
const host = "www.getresolvex.com";
const xml = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow: submitted ${urls.length} URLs → HTTP ${res.status}`);
