"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track } from "@/lib/analytics";

/** Counts page views (first-party, no cookies shared with third parties). */
export function AnalyticsBeacon() {
  const path = usePathname();
  useEffect(() => { track("page_view", { referrer: document.referrer ? new URL(document.referrer).hostname : "" }); }, [path]);
  // technical errors (type only, no message content: messages can contain personal data)
  useEffect(() => {
    let n = 0;
    const onErr = (e: ErrorEvent) => { if (n++ < 5) track("client_error", { kind: e.error?.name ?? "Error", source: (e.filename ?? "").split("/").pop()?.slice(0, 60) ?? "" }); };
    const onRej = (e: PromiseRejectionEvent) => { if (n++ < 5) track("client_error", { kind: e.reason?.name ?? "UnhandledRejection" }); };
    window.addEventListener("error", onErr);
    window.addEventListener("unhandledrejection", onRej);
    return () => { window.removeEventListener("error", onErr); window.removeEventListener("unhandledrejection", onRej); };
  }, []);
  return null;
}
