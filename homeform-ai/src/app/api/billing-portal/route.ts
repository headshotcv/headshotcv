import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/server";
import { getMembership, isWhopConfigured, storedSubscription } from "@/lib/whop/server";

/** Whop billing page: payment method and invoices. */
export async function POST() {
  if (!isWhopConfigured) return NextResponse.json({ error: "Le paiement n'est pas configuré." }, { status: 503 });
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  try {
    const sub = await storedSubscription(user.id);
    if (!sub?.whop_membership_id) return NextResponse.json({ error: "Aucun abonnement trouvé." }, { status: 404 });
    const { manage_url } = await getMembership(sub.whop_membership_id);
    if (!manage_url) throw new Error("manage_url vide : la clé API n'a pas la permission member:manage");
    return NextResponse.json({ url: manage_url });
  } catch (e) {
    console.error("[whop] billing page failed", e);
    return NextResponse.json({ error: "La page de gestion est momentanément indisponible." }, { status: 502 });
  }
}
