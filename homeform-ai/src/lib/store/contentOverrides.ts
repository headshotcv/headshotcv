"use client";
import { useEffect, useState } from "react";

/** Exercise overrides set by the administrator in /admin (hidden, featured, demo video URL). */
export type Overrides = Record<string, { hidden?: boolean; featured?: boolean; video?: string }>;
let cache: Promise<Overrides> | null = null;
const load = () => (cache ??= fetch("/api/content", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { exercises: {} })).then((j) => (j.exercises ?? {}) as Overrides).catch(() => ({})));

export function useOverrides() {
  const [o, setO] = useState<Overrides>({});
  useEffect(() => { let on = true; load().then((x) => on && setO(x)); return () => { on = false; }; }, []);
  return o;
}
