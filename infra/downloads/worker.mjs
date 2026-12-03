// Installers are uploaded through R2's authenticated dashboard, never this endpoint.
const FILES = new Set([
  "ResolveX-AppleSilicon.dmg",
  "ResolveX-Intel.dmg",
  "ResolveX-Setup.exe",
]);

export default {
  async fetch(request, env) {
    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const key = new URL(request.url).pathname.slice(1);
    if (!FILES.has(key)) return new Response("Not found", { status: 404 });
    const meta = await env.DOWNLOADS.head(key);
    if (!meta) return new Response("Not found", { status: 404 });
    const headers = new Headers({
      "Content-Type": key.endsWith(".dmg") ? "application/x-apple-diskimage" : "application/octet-stream",
      "Content-Disposition": `attachment; filename="${key}"`,
      "Content-Length": String(meta.size),
      "Accept-Ranges": "bytes",
      ETag: meta.httpEtag,
      "Last-Modified": meta.uploaded.toUTCString(),
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    });
    const matches = request.headers.get("If-None-Match");
    if (matches && matches.split(",").some(tag => tag.trim().replace(/^W\//, "") === meta.httpEtag || tag.trim() === "*")) {
      headers.delete("Content-Length");
      return new Response(null, { status: 304, headers });
    }
    if (request.method === "HEAD") return new Response(null, { headers });

    const rangeHeader = request.headers.get("Range");
    const ifRange = request.headers.get("If-Range");
    let range;
    if (rangeHeader && (!ifRange || ifRange === meta.httpEtag || ifRange === meta.uploaded.toUTCString())) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
      if (match && (match[1] || match[2])) {
        const start = match[1] ? Number(match[1]) : Math.max(0, meta.size - Number(match[2]));
        const end = match[1] && match[2] ? Math.min(Number(match[2]), meta.size - 1) : meta.size - 1;
        if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= meta.size) {
          return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${meta.size}` } });
        }
        range = { offset: start, length: end - start + 1 };
        headers.set("Content-Length", String(range.length));
        headers.set("Content-Range", `bytes ${start}-${end}/${meta.size}`);
      }
    }
    const object = await env.DOWNLOADS.get(key, range ? { range } : undefined);
    if (!object) return new Response("Not found", { status: 404 });
    return new Response(object.body, { status: range ? 206 : 200, headers });
  },
};
