import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth/server";
import { createCheckout, isWhopConfigured, storedSubscription } from "@/lib/whop/server";
import { siteOrigin } from "@/lib/origin";

const Body = z.object({ plan: z.enum(["monthly", "annual"]), acceptedTerms: z.literal(true) });

export async function POST(req: Request) {
  if (!isWhopConfigured) return NextResponse.json({ error: "Le paiement n'est pas encore configuré sur ce site." }, { status: 503 });
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide : accepte les conditions de vente." }, { status: 400 });

  try {
    const sub = await storedSubscription(user.id);
    if (sub && ["active", "trialing"].includes(sub.status)) return NextResponse.json({ error: "Tu as déjà un abonnement actif." }, { status: 409 });
    // a second subscription here would charge the customer twice once the first payment recovers
    if (sub?.status === "past_due") return NextResponse.json({ error: "Ton abonnement existe déjà mais son dernier paiement a échoué. Mets à jour ton moyen de paiement depuis « Mon compte »." }, { status: 409 });
    const url = await createCheckout({ userId: user.id, plan: parsed.data.plan, redirectUrl: `${siteOrigin(req)}/app?checkout=success` });
    return NextResponse.json({ url });
  } catch (e) {
    console.error("[whop] checkout failed", e);
    return NextResponse.json({ error: "Le paiement est momentanément indisponible. Aucun montant n'a été débité." }, { status: 502 });
  }
}
