import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { timingSafeEqual } from "node:crypto";
import { checkConfig, config } from "./config.js";
import { lastScan, loop, openLoops, setStatus } from "./db.js";
import { saveReplyDraft } from "./mail.js";
import { draft, scan } from "./scan.js";

const missing = checkConfig();
if (missing.length) {
  console.error(`Missing settings: ${missing.join(", ")}. Copy .env.example to .env and fill it in.`);
  process.exit(1);
}

const page = await readFile(new URL("../public/index.html", import.meta.url), "utf8");

function authorized(req) {
  if (!config.password) return true;
  const header = req.headers.authorization ?? "";
  const [, encoded = ""] = header.split(" ");
  const [, pass = ""] = Buffer.from(encoded, "base64").toString().split(/:(.*)/s);
  const a = Buffer.from(pass);
  const b = Buffer.from(config.password);
  return a.length === b.length && timingSafeEqual(a, b);
}

const send = (res, status, body) => {
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
};

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 100_000) throw new Error("Request too large");
  }
  return raw ? JSON.parse(raw) : {};
}

const server = createServer(async (req, res) => {
  if (!authorized(req)) {
    res.writeHead(401, { "WWW-Authenticate": 'Basic realm="Inbox Closer"' });
    return res.end("Sign in required");
  }
  const url = new URL(req.url, "http://localhost");
  try {
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(page);
    }
    if (req.method === "GET" && url.pathname === "/api/loops") return send(res, 200, { loops: openLoops(), lastScan: lastScan() });
    if (req.method === "POST" && url.pathname === "/api/scan") return send(res, 200, await scan());
    const match = url.pathname.match(/^\/api\/loops\/(\d+)\/(draft|save|done|dismiss)$/);
    if (req.method === "POST" && match) {
      const id = Number(match[1]);
      const item = loop(id);
      if (!item) return send(res, 404, { error: "Not found" });
      if (match[2] === "draft") return send(res, 200, await draft(id));
      if (match[2] === "save") {
        const { body } = await readJson(req);
        if (!body?.trim()) return send(res, 400, { error: "The reply is empty." });
        if (/\[[^\]]{2,60}\]/.test(body)) return send(res, 400, { error: "Fill in the [bracketed] parts first." });
        const folder = await saveReplyDraft({ to: item.counterpart_email, subject: item.subject, body, inReplyTo: item.reply_to_message_id, references: item.references_header });
        setStatus(id, "done");
        return send(res, 200, { saved: folder });
      }
      setStatus(id, match[2] === "done" ? "done" : "dismissed");
      return send(res, 200, { ok: true });
    }
    send(res, 404, { error: "Not found" });
  } catch (error) {
    console.error(error);
    send(res, 500, { error: error.message });
  }
});

server.listen(config.port, () => {
  console.log(`Inbox Closer Community is running on http://localhost:${config.port}`);
  if (!config.password) console.warn("ADMIN_PASSWORD is not set: only expose this on localhost.");
});

// Background scans.
const every = Math.max(1, config.scan.everyHours) * 3_600_000;
const run = () => scan().then((r) => console.log("scan", r)).catch((e) => console.error("scan failed:", e.message));
setTimeout(run, 5_000);
setInterval(run, every);
