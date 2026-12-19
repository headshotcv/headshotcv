"use client";
import { useCallback, useEffect, useState } from "react";

/** Favourite exercises, kept on this device (no personal data sent anywhere). */
const KEY = "hf:favorites";
const EVT = "hf:favorites";

function read(): string[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
}

export function useFavorites() {
  const [favs, setFavs] = useState<string[]>([]);
  useEffect(() => {
    setFavs(read());
    const on = () => setFavs(read());
    window.addEventListener(EVT, on);
    window.addEventListener("storage", on);
    return () => { window.removeEventListener(EVT, on); window.removeEventListener("storage", on); };
  }, []);
  const toggle = useCallback((id: string) => {
    const cur = read();
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
    window.dispatchEvent(new Event(EVT));
  }, []);
  return { favs, toggle, isFav: (id: string) => favs.includes(id) };
}
