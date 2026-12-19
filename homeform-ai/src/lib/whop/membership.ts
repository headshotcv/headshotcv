/** Pure mapping Whop membership → row of the `subscriptions` table (no network, unit-tested). */
export interface WhopMembership {
  id: string;
  status: string;
  variant_id?: string | null;
  account?: { id?: string } | null;
  metadata?: Record<string, unknown> | null;
  current_period_end?: string | null;
  cancel_at_period_end?: boolean | null;
  manage_url?: string | null;
  updated_at?: string | null;
}
export interface WhopPlans { accountId: string; monthly: string; annual: string }
export interface SubscriptionRow {
  userId: string;
  membershipId: string;
  status: "none" | "active" | "trialing" | "past_due" | "canceled";
  plan: "monthly" | "annual";
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  updatedAt: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** active/trialing (and completed one-time purchases) grant access; anything unknown never does. */
export function mapStatus(s: string): SubscriptionRow["status"] {
  switch (s) {
    case "active": case "completed": return "active";
    case "trialing": return "trialing";
    case "past_due": case "unresolved": return "past_due";
    case "canceled": case "expired": return "canceled";
    default: return "none";
  }
}

/** null when the membership was not bought through this site (other product, other account, no user). */
export function toSubscription(m: WhopMembership, plans: WhopPlans): SubscriptionRow | null {
  const userId = m.metadata?.user_id;
  if (typeof userId !== "string" || !UUID.test(userId)) return null;
  if (m.account?.id !== plans.accountId) return null;
  const plan = m.variant_id === plans.annual ? "annual" : m.variant_id === plans.monthly ? "monthly" : null;
  if (!plan) return null;
  return { userId, membershipId: m.id, status: mapStatus(m.status), plan, periodEnd: m.current_period_end ?? null, cancelAtPeriodEnd: !!m.cancel_at_period_end, updatedAt: m.updated_at ?? new Date().toISOString() };
}

/** Membership concerned by an event: its own id for membership.*, the linked one for payment.*. */
export function membershipIdOf(event: { type?: unknown; data?: unknown }): string | null {
  const d = (event.data ?? {}) as { id?: unknown; membership_id?: unknown; membership?: { id?: unknown } | null };
  const type = String(event.type ?? "");
  const id = type.startsWith("membership.") ? d.id : type.startsWith("payment.") ? d.membership_id ?? d.membership?.id : null;
  return typeof id === "string" && /^mem_[A-Za-z0-9]+$/.test(id) ? id : null;
}

/** Amount actually charged by a payment.succeeded event (major units). */
export function paymentOf(data: unknown): { id: string; amount: number; currency: string; paidAt: string } | null {
  const d = (data ?? {}) as Record<string, unknown>;
  const money = (d.amount_charged ?? d.total) as { amount?: unknown; currency?: unknown } | number | null | undefined;
  const amount = Number(typeof money === "object" && money ? money.amount : money);
  const currency = (typeof money === "object" && money ? money.currency : null) ?? d.currency;
  if (typeof d.id !== "string" || money === null || money === undefined || !Number.isFinite(amount) || typeof currency !== "string") return null;
  return { id: d.id, amount, currency: currency.toUpperCase(), paidAt: typeof d.paid_at === "string" ? d.paid_at : new Date().toISOString() };
}
