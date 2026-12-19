import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Storage used by the admin dashboard.
 * - With Supabase (service role): the `events` and `admin_content` tables.
 * - Local development without Supabase: an in-memory buffer of the REAL events received by
 *   /api/events on this server process (lost on restart). Never used in production.
 */
export interface StoredEvent { name: string; props: Record<string, unknown>; anon_id: string; session_id: string; path: string | null; created_at: string }

const g = globalThis as unknown as { __hfEvents?: StoredEvent[]; __hfContent?: Map<string, unknown> };
export const devMemoryAllowed = () => process.env.NODE_ENV !== "production";

export function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}

export function rememberEvent(e: StoredEvent) {
  if (!devMemoryAllowed()) return;
  g.__hfEvents ??= [];
  g.__hfEvents.push(e);
  if (g.__hfEvents.length > 20000) g.__hfEvents.splice(0, g.__hfEvents.length - 20000);
}

export async function eventsSince(since: Date): Promise<{ source: "supabase" | "memory" | "none"; events: StoredEvent[] }> {
  const sb = serviceClient();
  if (sb) {
    const out: StoredEvent[] = [];
    // paginate (Supabase caps a select at 1000 rows by default)
    for (let from = 0; from < 100000; from += 1000) {
      const { data, error } = await sb.from("events").select("name, props, anon_id, session_id, path, created_at").gte("created_at", since.toISOString()).order("created_at", { ascending: true }).range(from, from + 999);
      if (error) throw new Error(error.message);
      out.push(...((data ?? []) as StoredEvent[]));
      if (!data || data.length < 1000) break;
    }
    return { source: "supabase", events: out };
  }
  if (devMemoryAllowed()) return { source: "memory", events: (g.__hfEvents ?? []).filter((e) => e.created_at >= since.toISOString()) };
  return { source: "none", events: [] };
}

/* --------------------------------------------------------- admin content (overrides, offers) */

export type ContentKind = "exercise" | "offer" | "program";
export interface ContentRow { kind: ContentKind; key: string; value: Record<string, unknown>; updated_at?: string }

export async function listContent(kind?: ContentKind): Promise<ContentRow[]> {
  const sb = serviceClient();
  if (sb) {
    let q = sb.from("admin_content").select("kind, key, value, updated_at");
    if (kind) q = q.eq("kind", kind);
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    return (data ?? []) as ContentRow[];
  }
  if (!devMemoryAllowed()) return [];
  g.__hfContent ??= new Map();
  return [...g.__hfContent.values()].filter((r) => !kind || (r as ContentRow).kind === kind) as ContentRow[];
}

export async function putContent(row: ContentRow, by: string) {
  const sb = serviceClient();
  if (sb) {
    const { error } = await sb.from("admin_content").upsert({ ...row, updated_at: new Date().toISOString(), updated_by: by });
    if (error) throw new Error(error.message);
    return;
  }
  if (!devMemoryAllowed()) throw new Error("Stockage indisponible : configure Supabase.");
  g.__hfContent ??= new Map();
  g.__hfContent.set(`${row.kind}:${row.key}`, { ...row, updated_at: new Date().toISOString() });
}

export async function deleteContent(kind: ContentKind, key: string) {
  const sb = serviceClient();
  if (sb) { const { error } = await sb.from("admin_content").delete().eq("kind", kind).eq("key", key); if (error) throw new Error(error.message); return; }
  g.__hfContent?.delete(`${kind}:${key}`);
}

export async function subscriptionCounts() {
  const sb = serviceClient();
  if (!sb) return null;
  const { data, error } = await sb.from("subscriptions").select("status, plan");
  if (error) return null;
  const rows = (data ?? []) as { status: string; plan: string | null }[];
  return { active: rows.filter((r) => r.status === "active" || r.status === "trialing").length, pastDue: rows.filter((r) => r.status === "past_due").length, canceled: rows.filter((r) => r.status === "canceled").length, monthly: rows.filter((r) => (r.status === "active" || r.status === "trialing") && r.plan === "monthly").length, annual: rows.filter((r) => (r.status === "active" || r.status === "trialing") && r.plan === "annual").length };
}

export async function activeAccounts(days: number) {
  const sb = serviceClient();
  if (!sb) return null;
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const { data, error } = await sb.from("workout_logs").select("user_id").gte("created_at", since).limit(50000);
  if (error) return null;
  return new Set((data ?? []).map((r: { user_id: string }) => r.user_id)).size;
}
