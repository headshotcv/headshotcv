"use client";
import { useState } from "react";
import { useAccount } from "@/lib/store/AccountProvider";
import { Button } from "@/components/ui/Button";

/** Payment method / invoices (Whop) and cancellation, for a paid or past-due subscription. */
export function SubscriptionActions() {
  const { data, refresh } = useAccount();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const s = data.subscription;

  async function call(path: string) {
    const r = await fetch(path, { method: "POST" });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error ?? "Service momentanément indisponible.");
    return j as { url?: string };
  }
  async function run(f: () => Promise<void>) {
    setBusy(true); setMsg(null);
    try { await f(); } catch (e) { setMsg({ ok: false, text: (e as Error).message }); } finally { setBusy(false); }
  }
  const manage = () => run(async () => { const { url } = await call("/api/billing-portal"); if (url) window.location.href = url; });
  const cancel = () => run(async () => {
    if (!confirm(s.status === "past_due" ? "Résilier ton abonnement ? Il prendra fin immédiatement." : "Résilier ton abonnement ? Tu gardes l’accès jusqu’à la fin de la période déjà payée.")) return;
    await call("/api/subscription/cancel");
    await refresh();
    setMsg({ ok: true, text: "Résiliation enregistrée. Il n’y aura plus de prélèvement." });
  });

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Button variant={s.status === "past_due" ? undefined : "outline"} size="sm" disabled={busy} onClick={manage}>{s.status === "past_due" ? "Mettre à jour mon paiement" : "Paiement et factures"}</Button>
        {!s.cancelAtPeriodEnd && <Button variant="outline" size="sm" disabled={busy} onClick={cancel}>Résilier</Button>}
      </div>
      {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-3 text-sm ${msg.ok ? "text-volt" : "text-flare"}`}>{msg.text}</p>}
    </div>
  );
}
