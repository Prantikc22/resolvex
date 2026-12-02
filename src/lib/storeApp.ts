/**
 * The Google Play app is a Trusted Web Activity that opens this site. Store rules don't allow selling
 * subscriptions there outside Play Billing, so when the site runs inside it we hide prices and checkout.
 * Chrome marks the TWA launch with the referrer `android-app://<package>`; we remember it in a cookie.
 */
export const STORE_APP_COOKIE = "rx_store_app";
export const ANDROID_PACKAGE = "com.resolutex.resolvex";

export function isAndroidAppReferrer(referrer: string | null | undefined) {
  return Boolean(referrer && referrer.startsWith(`android-app://${ANDROID_PACKAGE}`));
}

/** Client-side check (also records the TWA launch if the server didn't see the referrer). */
export function isStoreApp(): boolean {
  if (typeof document === "undefined") return false;
  if (document.cookie.split("; ").some((c) => c === `${STORE_APP_COOKIE}=android`)) return true;
  if (isAndroidAppReferrer(document.referrer)) {
    document.cookie = `${STORE_APP_COOKIE}=android; path=/; max-age=31536000; samesite=lax; secure`;
    return true;
  }
  return false;
}
