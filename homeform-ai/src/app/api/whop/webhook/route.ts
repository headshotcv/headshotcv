import { NextResponse } from "next/server";
import { getMembership, isWhopConfigured, saveMembership, WhopError } from "@/lib/whop/server";
import { membershipIdOf, paymentOf } from "@/lib/whop/membership";
import { verifyWhopSignature } from "@/lib/whop/signature";
import { supabaseAdmin } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * Source of truth for access. The event is only a signal: the current membership is always read back
 * from Whop, so duplicated or out-of-order deliveries are harmless. Any failure answers 5xx so that
 * Whop retries: a customer who paid must never stay without access silently.
 */
export async function POST(req: Request) {
  if (!isWhopConfigured) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const raw = await req.text();
  if (!verifyWhopSignature(raw, req.headers, process.env.WHOP_WEBHOOK_SECRET!)) return NextResponse.json({ error: "invalid signature" }, { status: 400 });

  let event: { type?: string; data?: unknown };
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: "invalid body" }, { status: 400 }); }
  const id = membershipIdOf(event);
  if (!id) return NextResponse.json({ received: true, ignored: "no membership" });

  try {
    const saved = await saveMembership(await getMembership(id));
    if (!saved) { console.warn("[whop] membership without a MuscleGlow account", id); return NextResponse.json({ received: true, ignored: "not ours" }); }
    const pay = event.type === "payment.succeeded" ? paymentOf(event.data) : null;
    if (pay && saved.outcome !== "unknown_user") {
      const { error } = await supabaseAdmin().from("payments").upsert({ id: pay.id, user_id: saved.userId, membership_id: id, amount: pay.amount, currency: pay.currency, paid_at: pay.paidAt });
      if (error) throw new Error(`Supabase: ${error.message}`);
    }
    return NextResponse.json({ received: true, outcome: saved.outcome });
  } catch (e) {
    // the dashboard "test" button sends a membership that does not exist
    if (e instanceof WhopError && e.status === 404) return NextResponse.json({ received: true, ignored: "unknown membership" });
    console.error("[whop] webhook failed, Whop will retry", event.type, id, e);
    return NextResponse.json({ error: "temporary failure" }, { status: 500 });
  }
}
