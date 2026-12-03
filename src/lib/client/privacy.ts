"use client";

import { privacyCookie, readPrivacyChoice, type PrivacyChoice } from "@/lib/privacy";

export const OPEN_PRIVACY_SETTINGS = "rx:privacy-open";
const CHANGED = "rx:privacy-changed";
let sessionChoice: PrivacyChoice | null = null;

export function privacySnapshot(): PrivacyChoice | "unselected" | "loading" {
  try {
    return readPrivacyChoice(document.cookie) ?? sessionChoice ?? "unselected";
  } catch {
    return sessionChoice ?? "unselected";
  }
}

export function privacyServerSnapshot(): ReturnType<typeof privacySnapshot> {
  return "loading";
}

export function subscribePrivacy(callback: () => void) {
  window.addEventListener(CHANGED, callback);
  window.addEventListener("focus", callback);
  return () => {
    window.removeEventListener(CHANGED, callback);
    window.removeEventListener("focus", callback);
  };
}

export function savePrivacyChoice(choice: PrivacyChoice) {
  sessionChoice = choice;
  try {
    document.cookie = privacyCookie(choice, window.location.protocol === "https:");
    if (readPrivacyChoice(document.cookie) === choice) sessionChoice = null;
  } catch {
    // When storage is blocked, remember the choice for this page session only.
  }
  window.rxWebsiteAnalytics?.updateConsent(choice === "analytics");
  window.dispatchEvent(new Event(CHANGED));
}

export function openPrivacySettings() {
  window.dispatchEvent(new Event(OPEN_PRIVACY_SETTINGS));
}
