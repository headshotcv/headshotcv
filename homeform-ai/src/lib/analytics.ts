"use client";
/**
 * First-party product analytics. Events go ONLY to our own endpoint (/api/events): no advertising
 * platform, no video, no body data. Health-related or personal fields are stripped client-side.
 */
type Props = Record<string, string | number | boolean | null | undefined>;

/** never sent, whatever the caller passes */
const DENY = /age|weight|height|poids|taille|limitation|zone|health|sante|email|name|nom|phone/i;

function id(store: Storage | undefined, key: string) {
  try {
    if (!store) return "na";
    let v = store.getItem(key);
    if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); store.setItem(key, v); }
    return v;
  } catch { return "na"; }
}

export function track(name: string, props: Props = {}) {
  if (typeof window === "undefined") return;
  const clean: Props = {};
  for (const [k, v] of Object.entries(props)) if (!DENY.test(k) && v !== undefined) clean[k] = typeof v === "string" ? v.slice(0, 120) : v;
  const body = JSON.stringify({ name, props: clean, anon: id(window.localStorage, "hf:anon"), session: id(window.sessionStorage, "hf:session"), path: location.pathname, ts: Date.now() });
  try {
    if (navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }))) return;
  } catch { /* fall through */ }
  fetch("/api/events", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true }).catch(() => {});
}
