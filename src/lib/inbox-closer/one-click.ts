import "server-only";
import { lookup } from "node:dns";
import { request } from "node:https";
import { isIP } from "node:net";
import { isPublicAddress } from "@/lib/inbox-closer/tidy-rules";

/**
 * Sends an RFC 8058 one-click unsubscribe. The address comes from an email,
 * so it is untrusted: https on the normal port only, never a private network
 * (checked on the address actually connected to), no redirects, no reply read.
 */
export function oneClickUnsubscribe(raw: string): Promise<boolean> {
  return new Promise((resolve) => {
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      return resolve(false);
    }
    const host = url.hostname.replace(/^\[|\]$/g, "");
    if (url.protocol !== "https:" || (url.port && url.port !== "443") || url.username || url.password) return resolve(false);
    if (isIP(host) && !isPublicAddress(host)) return resolve(false);
    const body = "List-Unsubscribe=One-Click";
    const req = request(
      url,
      {
        method: "POST",
        agent: false,
        headers: { "Content-Type": "application/x-www-form-urlencoded", "Content-Length": Buffer.byteLength(body) },
        signal: AbortSignal.timeout(8000),
        lookup: (hostname, options, callback) =>
          lookup(hostname, { ...options, all: true }, (error, addresses) => {
            if (error) return callback(error, "", 4);
            if (!addresses.length || addresses.some((a) => !isPublicAddress(a.address))) return callback(new Error("address not allowed"), "", 4);
            if (options.all) return callback(null, addresses);
            callback(null, addresses[0].address, addresses[0].family);
          }),
      },
      (res) => {
        res.destroy();
        resolve((res.statusCode ?? 500) >= 200 && (res.statusCode ?? 500) < 300);
      },
    );
    req.on("error", () => resolve(false));
    req.end(body);
  });
}
