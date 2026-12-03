"use client";

import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { privacyServerSnapshot, privacySnapshot, subscribePrivacy } from "@/lib/client/privacy";
import { isPublicWebsitePath } from "@/lib/website-analytics";

/** Consent changes update both SDKs; private routes always get a fresh document. */
export function WebsiteAnalytics() {
  const pathname = usePathname();
  const choice = useSyncExternalStore(subscribePrivacy, privacySnapshot, privacyServerSnapshot);

  useLayoutEffect(() => {
    if (isPublicWebsitePath(pathname)) {
      window.rxInitWebsiteAnalytics?.();
    } else if (window.rxWebsiteAnalytics?.active) {
      window.rxWebsiteAnalytics.stop();
      // A programmatic navigation may bypass the bootstrap's anchor listener.
      window.location.reload();
    }
  }, [pathname]);

  useEffect(() => {
    if (choice !== "loading") window.rxWebsiteAnalytics?.updateConsent(choice === "analytics");
  }, [choice]);

  return null;
}
