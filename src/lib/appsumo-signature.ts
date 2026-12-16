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
  if (!key || !timestamp || !signature || !/^\d+$/.test(timestamp)) return false;
  if (Math.abs(now - Number(timestamp)) > MAX_SKEW_MS) return false;
  const given = signature.trim().toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(given)) return false;
  return crypto.timingSafeEqual(Buffer.from(appsumoSignature(key, timestamp, raw)), Buffer.from(given));
}
