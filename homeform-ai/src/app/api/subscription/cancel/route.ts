import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/server";
import { cancelAtPeriodEnd, isWhopConfigured, saveMembership, storedSubscription } from "@/lib/whop/server";

/** Stops the renewal. Access stays until the end of the paid period (a past-due subscription ends now). */
export async function POST() {
  if (!isWhopConfigured) return NextResponse.json({ error: "Le paiement n'est pas configuré." }, { status: 503 });
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  try {
    const sub = await storedSubscription(user.id);
    if (!sub?.whop_membership_id || !["active", "trialing", "past_due"].includes(sub.status)) return NextResponse.json({ error: "Aucun abonnement actif à résilier." }, { status: 404 });
    const m = await cancelAtPeriodEnd(sub.whop_membership_id);
    // already cancelled at Whop: a storage problem here is caught up by the webhook
    await saveMembership(m).catch((e) => console.error("[whop] cancelled, storage pending", e));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[whop] cancel failed", e);
    return NextResponse.json({ error: "La résiliation n'a pas pu être enregistrée. Réessaie ou écris-nous." }, { status: 502 });
  }
}
