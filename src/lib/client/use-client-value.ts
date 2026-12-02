"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * A value that only exists in the browser (time zone, device capability),
 * read without a hydration mismatch: the server render uses `fallback`.
 */
export function useClientValue<T>(read: () => T, fallback: T): T {
  return useSyncExternalStore(noop, read, () => fallback);
}
