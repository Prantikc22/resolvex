import { NextResponse } from "next/server";

/**
 * Digital Asset Links for the Android app (Trusted Web Activity). Lets Android
 * verify that com.resolutex.resolvex belongs to this site, so the app opens
 * full-screen without a browser bar. Fingerprints come from env:
 * ANDROID_SHA256_CERT_FINGERPRINTS = comma-separated SHA-256 fingerprints of
 * the Play App Signing key and your upload key (Play Console → App integrity).
 */
export const dynamic = "force-dynamic";

export function GET() {
  const fingerprints = (process.env.ANDROID_SHA256_CERT_FINGERPRINTS ?? "")
    .split(",")
    .map((f) => f.trim().toUpperCase())
    .filter((f) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f));
  const body = fingerprints.length
    ? [{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: "com.resolutex.resolvex", sha256_cert_fingerprints: fingerprints } }]
    : [];
  return NextResponse.json(body, { headers: { "cache-control": "public, max-age=3600" } });
}
