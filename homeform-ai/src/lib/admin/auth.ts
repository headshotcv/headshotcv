import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireUser } from "@/lib/auth/server";

export type AdminAccess =
  | { ok: true; email: string; mode: "supabase" | "local-dev" }
  | { ok: false; reason: "not_signed_in" | "forbidden" | "not_configured" };

/** Comma-separated list of administrator e-mails (server-only env var, never NEXT_PUBLIC_). */
const ADMINS = () => (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

/**
 * Server-side check, run on every admin page and API call.
 * - Production: Supabase session + e-mail listed in ADMIN_EMAILS.
 * - Local development without Supabase (NODE_ENV !== "production"): open on the developer's machine only.
 */
export async function adminAccess(): Promise<AdminAccess> {
  if (!isSupabaseConfigured) {
    return process.env.NODE_ENV !== "production" ? { ok: true, email: "développement local", mode: "local-dev" } : { ok: false, reason: "not_configured" };
  }
  const u = await requireUser();
  if (!u) return { ok: false, reason: "not_signed_in" };
  if (!ADMINS().includes(u.email.toLowerCase())) return { ok: false, reason: "forbidden" };
  return { ok: true, email: u.email, mode: "supabase" };
}
