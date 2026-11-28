"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackPageView, syncConsentToTags } from "@/lib/analytics";
import { captureTouchFromLocation, getOrCreateVisitorId } from "@/lib/visitor";

/** Fires page_view on App Router navigations and refreshes attribution. */
export default function AnalyticsProvider() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const first = useRef(true);

  useEffect(() => {
    syncConsentToTags();
    captureTouchFromLocation();
    getOrCreateVisitorId();
  }, []);

  useEffect(() => {
    const qs = searchParams?.toString();
    const path = qs ? `${pathname}?${qs}` : pathname;
    if (first.current) {
      first.current = false;
      captureTouchFromLocation();
      trackPageView(pathname);
      return;
    }
    captureTouchFromLocation();
    trackPageView(pathname);
    void path;
  }, [pathname, searchParams]);

  useEffect(() => {
    const onConsent = () => {
      syncConsentToTags();
      getOrCreateVisitorId();
    };
    window.addEventListener("mk:consent", onConsent);
    return () => window.removeEventListener("mk:consent", onConsent);
  }, []);

  return null;
}
