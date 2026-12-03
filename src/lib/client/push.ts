"use client";

import { api } from "@/lib/client/api";

/**
 * Web Push for reminders: the service worker (public/sw.js) shows them even
 * when ResolveX is closed. Works in Chrome/Edge/Firefox, Safari 16+ on the
 * Mac, the Android app (Trusted Web Activity, via notification delegation)
 * and iOS 16.4+ home-screen web apps.
 */

const PROMPTED_KEY = "rx:push-prompted";

export function pushSupported() {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

export async function registerServiceWorker() {
  if (!pushSupported()) return null;
  try {
    return await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  } catch {
    return null;
  }
}

async function readyRegistration() {
  await registerServiceWorker();
  return navigator.serviceWorker.ready;
}

function base64UrlToBytes(value: string) {
  const padded = (value + "=".repeat((4 - (value.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

/** True when this browser has a push subscription the server knows about. */
export async function pushEnabled() {
  if (!pushSupported() || Notification.permission !== "granted") return false;
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return false;
  try {
    const { subscribed } = await api<{ subscribed: boolean }>(`/api/push?endpoint=${encodeURIComponent(sub.endpoint)}`);
    if (!subscribed) await api("/api/push", { method: "POST", json: sub.toJSON() });
    return true;
  } catch {
    return true;
  }
}

/** Asks for permission (must run from a click) and registers this device. */
export async function enablePush({ test = true } = {}): Promise<"enabled" | "denied" | "unsupported" | "unavailable"> {
  if (!pushSupported()) return "unsupported";
  const permission = await Notification.requestPermission();
  window.localStorage.setItem(PROMPTED_KEY, "1");
  if (permission !== "granted") return "denied";
  const { publicKey } = await api<{ publicKey: string | null }>("/api/push");
  if (!publicKey) return "unavailable";
  const reg = await readyRegistration();
  let sub = await reg.pushManager.getSubscription();
  const key = base64UrlToBytes(publicKey);
  const current = sub?.options.applicationServerKey;
  if (sub && current && new Uint8Array(current).toString() !== key.toString()) {
    await sub.unsubscribe();
    sub = null;
  }
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  await api("/api/push", { method: "POST", json: { ...sub.toJSON(), test } });
  return "enabled";
}

export async function disablePush() {
  if (!pushSupported()) return;
  const reg = await navigator.serviceWorker.getRegistration("/");
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await api("/api/push", { method: "DELETE", json: { endpoint: sub.endpoint } }).catch(() => undefined);
  await sub.unsubscribe();
}

/** Whether to offer push once, right after the person's first reminder. */
export function shouldPromptForPush() {
  return pushSupported() && Notification.permission === "default" && !window.localStorage.getItem(PROMPTED_KEY);
}

export function markPushPrompted() {
  window.localStorage.setItem(PROMPTED_KEY, "1");
}

/** Shows a notification from the page; Android Chrome only allows it through the service worker. */
export async function showLocalNotification(title: string, body: string, tag: string) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  const reg = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration("/") : undefined;
  if (reg) return reg.showNotification(title, { body, tag, icon: "/icons/icon-192.png", badge: "/icons/badge-96.png", data: { url: "/app/tasks?tab=reminders" } });
  try {
    new Notification(title, { body, tag });
  } catch {
    /* constructor unsupported (Android) */
  }
}
