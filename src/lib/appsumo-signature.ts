import crypto from "node:crypto";

const MAX_SKEW_MS = 5 * 60 * 1000;

/** AppSumo's signature: lowercase hex HMAC-SHA256(key, timestamp + raw body). */
export function appsumoSignature(key: string, timestamp: string, raw: Buffer) {
  return crypto.createHmac("sha256", key).update(Buffer.concat([Buffer.from(timestamp), raw])).digest("hex");
}

/**
 * True only when the key is set, the timestamp is a number within 5 minutes of
 * now (either way) and the signature matches, compared in constant time.
 */
export function verifyAppsumoSignature(
  key: string | undefined,
  raw: Buffer,
  timestamp: string | null,
  signature: string | null,
  now = Date.now(),
) {
  return checkAppsumoSignature(key, raw, timestamp, signature, now) === "ok";
}

/** Same check, naming why a request was refused. The reason never contains a secret. */
export function checkAppsumoSignature(
  key: string | undefined,
  raw: Buffer,
  timestamp: string | null,
  signature: string | null,
  now = Date.now(),
) {
  if (!key) return "no_key";
  if (!timestamp || !/^\d+$/.test(timestamp)) return "bad_timestamp";
  if (Math.abs(now - Number(timestamp)) > MAX_SKEW_MS) return "stale_timestamp";
  const given = (signature ?? "").trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(given)) return "bad_signature_format";
  return crypto.timingSafeEqual(Buffer.from(appsumoSignature(key, timestamp, raw)), Buffer.from(given)) ? "ok" : "mismatch";
}
