"use client";

import { isStoreApp } from "@/lib/storeApp";
import { useClientValue } from "@/lib/client/use-client-value";

/** True when the site is running inside the Google Play app (see lib/storeApp). */
export function useStoreApp() {
  return useClientValue(isStoreApp, false);
}
