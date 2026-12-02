"use client";

import { useEffect, useState } from "react";
import { isStoreApp } from "@/lib/storeApp";

/** True when the site is running inside the Google Play app (see lib/storeApp). */
export function useStoreApp() {
  const [storeApp, setStoreApp] = useState(false);
  useEffect(() => setStoreApp(isStoreApp()), []);
  return storeApp;
}
