import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { cancelNow, storedSubscription, WhopError } from "@/lib/whop/server";

/** RGPD — right to erasure: cancels the subscription and deletes the account and all its data. */
export async function DELETE() {
  const user = await requireUser();
  if (!user) return NextResponse.json({ error: "Connexion requise." }, { status: 401 });
  try {
    const sub = await storedSubscription(user.id);
    if (sub?.whop_membership_id && ["active", "trialing", "past_due"].includes(sub.status)) {
      await cancelNow(sub.whop_membership_id).catch((e) => { if (!(e instanceof WhopError && e.status === 404)) throw e; });
    }
  } catch (e) {
    // never delete the account while the customer could still be charged
    console.error("[account] subscription not cancelled, deletion stopped", e);
    return NextResponse.json({ error: "Ton abonnement n'a pas pu être résilié : le compte n'a pas été supprimé." }, { status: 502 });
  }
  // rows cascade on auth.users deletion (see supabase/migrations)
  const { error } = await supabaseAdmin().auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
