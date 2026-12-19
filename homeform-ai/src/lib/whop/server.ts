import "server-only";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { PlanId } from "@/config/pricing";
import { toSubscription, type WhopMembership } from "./membership";

const env = process.env;
const sandbox = env.WHOP_ENVIRONMENT === "sandbox";
const API = sandbox ? "https://sandbox-api.whop.com/api/v1" : "https://api.whop.com/api/v1";
const API_VERSION = "2026-12-16-2";

/** Sandbox test cards must never unlock the live site. */
export const whopBlockedInProduction = sandbox && env.VERCEL_ENV === "production";

/** Selling requires everything: a payment we could not record would leave a customer without access. */
export const isWhopConfigured = Boolean(
  env.WHOP_API_KEY && env.WHOP_ACCOUNT_ID && env.WHOP_PLAN_MONTHLY && env.WHOP_PLAN_ANNUAL && env.WHOP_WEBHOOK_SECRET
  && isSupabaseConfigured && env.SUPABASE_SERVICE_ROLE_KEY && !whopBlockedInProduction,
);

export class WhopError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

async function whop<T>(method: "GET" | "POST" | "PATCH", path: string, body?: unknown): Promise<T> {
  const r = await fetch(`${API}${path}`, {
    method,
    headers: { authorization: `Bearer ${env.WHOP_API_KEY}`, "Api-Version-Date": API_VERSION, ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(method === "GET" ? 3500 : 10000),
  });
  if (!r.ok) throw new WhopError(r.status, `Whop ${method} ${path.split("/")[1]} → ${r.status} ${(await r.text()).slice(0, 300)}`);
  return (await r.json()) as T;
}

export async function createCheckout(o: { userId: string; plan: PlanId; redirectUrl: string }): Promise<string> {
  const c = await whop<{ purchase_url?: string | null }>("POST", "/checkout_configurations", {
    account_id: env.WHOP_ACCOUNT_ID,
    variant_id: o.plan === "annual" ? env.WHOP_PLAN_ANNUAL : env.WHOP_PLAN_MONTHLY,
    redirect_url: o.redirectUrl,
    metadata: { user_id: o.userId },
  });
  if (!c.purchase_url?.startsWith("https://")) throw new Error("Whop n'a pas renvoyé d'URL de paiement");
  return c.purchase_url;
}

export const getMembership = (id: string) => whop<WhopMembership>("GET", `/memberships/${encodeURIComponent(id)}`);
export const cancelAtPeriodEnd = (id: string) => whop<WhopMembership>("PATCH", `/memberships/${encodeURIComponent(id)}`, { cancel_at_period_end: true });
export const cancelNow = (id: string) => whop<WhopMembership>("POST", `/memberships/${encodeURIComponent(id)}/cancel`, {});

/** Writes the state of a membership (ordering and duplicates are handled atomically in SQL). Throws on failure. */
export async function saveMembership(m: WhopMembership): Promise<{ userId: string; outcome: string } | null> {
  const row = toSubscription(m, { accountId: env.WHOP_ACCOUNT_ID ?? "", monthly: env.WHOP_PLAN_MONTHLY ?? "", annual: env.WHOP_PLAN_ANNUAL ?? "" });
  if (!row) return null;
  const { data, error } = await supabaseAdmin().rpc("apply_whop_membership", {
    p_user: row.userId, p_membership: row.membershipId, p_status: row.status, p_plan: row.plan,
    p_period_end: row.periodEnd, p_cancel: row.cancelAtPeriodEnd, p_updated_at: row.updatedAt,
  });
  if (error) throw new Error(`Supabase: ${error.message}`);
  return { userId: row.userId, outcome: String(data) };
}

/** Stored subscription. Throws on a database error so callers never mistake it for "no subscription". */
export async function storedSubscription(userId: string) {
  const { data, error } = await supabaseAdmin().from("subscriptions").select("whop_membership_id, status").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data as { whop_membership_id: string | null; status: string } | null;
}
