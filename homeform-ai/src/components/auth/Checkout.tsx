"use client";
import { track } from "@/lib/analytics";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AccountProvider, useAccount } from "@/lib/store/AccountProvider";
import { hasAccess } from "@/lib/store/types";
import { repo } from "@/lib/store/repo";
import { useClaimDraft } from "@/lib/store/useClaimDraft";
import { allowDevUnlock } from "@/lib/supabase/config";
import { INCLUDED, PLANS, annualSaving, formatPrice, type PlanId } from "@/config/pricing";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { LocalModeBanner } from "@/components/app/LocalModeBanner";
import { PageSkeleton } from "@/components/app/Paywall";
import { cn } from "@/lib/cn";
import { ValueShowcase } from "./ValueShowcase";
import { Aurora, Emo, GlowCard } from "@/components/ui/fx";
import { motion } from "motion/react";

function Inner({ paymentReady }: { paymentReady: boolean }) {
  useClaimDraft();
  const sp = useSearchParams();
  const router = useRouter();
  const { user, data, loading, refresh } = useAccount();
  const [plan, setPlan] = useState<PlanId>((sp.get("plan") as PlanId) === "monthly" ? "monthly" : "annual");
  const [terms, setTerms] = useState(false);
  const [immediate, setImmediate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelled = sp.get("checkout") === "cancel";
  const p = PLANS[plan];
  const s = annualSaving();

  if (loading) return <div className="py-10"><PageSkeleton /></div>;
  if (hasAccess(data.subscription)) {
    return (
      <div className="mx-auto max-w-lg py-20 text-center">
        <h1 className="display text-5xl">Tu es déjà abonné</h1>
        <Link href="/app" className="mt-6 inline-block underline">Aller à mon espace</Link>
      </div>
    );
  }

  async function pay() {
    track("checkout_click", { plan });
    setError(null);
    if (!terms || !immediate) return setError("Merci de cocher les deux cases pour continuer.");
    setBusy(true);
    try {
      const r = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan, acceptedTerms: true }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Paiement indisponible.");
      window.location.href = j.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
      setBusy(false);
    }
  }
  async function devUnlock() {
    if (!user) return;
    await repo.setDevSubscription(user, { status: "dev", plan });
    await refresh();
    router.push("/app?checkout=dev");
  }

  return (
    <div className="py-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="max-w-3xl">
        <p className="eyebrow !text-volt">Étape 3 sur 3 · ton abonnement</p>
        <h1 className="display mt-3 text-5xl sm:text-7xl">{user?.firstName ? <>{user.firstName}, débloque <span className="text-volt">ton programme</span></> : <>Débloque <span className="text-volt">ton programme</span></>} <Emo>🔓</Emo></h1>
        <p className="mt-4 text-lg text-bone/70">Tout ce que tu as vu jusqu’ici est construit sur tes réponses. L’abonnement donne accès aux séances guidées, au suivi, à l’analyse vidéo et au coach.</p>
      </motion.div>
      <ValueShowcase data={data} />
    <div id="offre" className="mx-auto mt-16 grid max-w-5xl scroll-mt-10 gap-10 lg:grid-cols-[1fr_1fr]">
      <div>
        <h2 className="display text-4xl sm:text-5xl">Ce qui est inclus</h2>
        <ul className="mt-6 space-y-3 text-[15px]">
          {INCLUDED.map((f, i) => <motion.li key={f} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-volt/15 text-sm text-volt">✓</span>{f}</motion.li>)}
        </ul>
      </div>
      <GlowCard className="p-6 sm:p-8">
        {cancelled && <p className="mb-4 rounded-xl border border-line p-3 text-sm text-bone/80">Paiement annulé : aucun montant n’a été débité.</p>}
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Formule">
          {(["monthly", "annual"] as PlanId[]).map((id) => (
            <button key={id} role="radio" aria-checked={plan === id} onClick={() => setPlan(id)} className={cn("focus-ring rounded-2xl border p-4 text-left transition-[border,background,box-shadow,transform] duration-200 hover:-translate-y-0.5", plan === id ? "border-volt bg-volt/[0.08] shadow-[0_0_0_1px_var(--color-volt),0_14px_40px_-18px_rgba(212,255,58,0.55)]" : "border-line hover:border-bone/30")}>
              <span className="block text-sm text-bone/70">{PLANS[id].label}</span>
              <span className="text-2xl font-bold tabular">{formatPrice(PLANS[id].price)}</span>
              <span className="text-sm text-mute"> {PLANS[id].periodShort}</span>
            </button>
          ))}
        </div>
        <dl className="mt-6 space-y-2 border-y border-line py-5 text-sm">
          <div className="flex justify-between"><dt className="text-bone/70">À payer aujourd’hui</dt><dd className="font-semibold tabular">{formatPrice(p.price)} TTC</dd></div>
          <div className="flex justify-between"><dt className="text-bone/70">Renouvellement</dt><dd>{plan === "annual" ? "chaque année" : "chaque mois"}, même prix</dd></div>
          {plan === "annual" && <div className="flex justify-between"><dt className="text-bone/70">Équivalent mensuel</dt><dd className="tabular">{formatPrice(s.perMonth)}</dd></div>}
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-bone/70">{p.renewal}</p>
        <label className="mt-5 flex items-start gap-3 text-sm">
          <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-1 accent-[var(--color-volt)]" />
          <span>J’accepte les <Link href="/legal/cgv" target="_blank" className="underline">conditions générales de vente</Link>, y compris le renouvellement automatique décrit ci-dessus.</span>
        </label>
        <label className="mt-3 flex items-start gap-3 text-sm">
          <input type="checkbox" checked={immediate} onChange={(e) => setImmediate(e.target.checked)} className="mt-1 accent-[var(--color-volt)]" />
          <span>Je demande l’accès immédiat au service. Je peux me rétracter sous 14 jours ; dans ce cas, un montant proportionnel à la période déjà utilisée pourra être retenu.</span>
        </label>
        {error && <p role="alert" className="mt-4 rounded-xl border border-flare/40 p-3 text-sm text-flare">{error}</p>}
        {paymentReady ? (
          <Button size="lg" arrow className="mt-6 w-full" disabled={busy} onClick={pay}>{busy ? "Redirection…" : `Payer ${formatPrice(p.price)}`}</Button>
        ) : (
          <div className="mt-6 space-y-3">
            <p className="rounded-xl border border-amber-300/40 bg-amber-300/[0.06] p-3 text-sm text-amber-100">Le paiement n’est pas encore configuré sur ce site. Aucun paiement ne peut être effectué.</p>
            {allowDevUnlock && <Button variant="outline" className="w-full" onClick={devUnlock}>Mode développement : activer un accès de test (gratuit)</Button>}
          </div>
        )}
        <p className="mt-4 text-center text-xs text-mute">Paiement sécurisé par Whop. MuscleGlow ne stocke jamais tes données bancaires.</p>
      </GlowCard>
    </div>
    </div>
  );
}

export function Checkout({ paymentReady }: { paymentReady: boolean }) {
  return (
    <AccountProvider>
      <div className="relative min-h-dvh overflow-hidden">
        <Aurora />
        <LocalModeBanner />
        <header className="relative z-10 border-b border-line"><div className="wrap flex h-16 items-center"><Logo /></div></header>
        <main className="wrap relative z-10"><Inner paymentReady={paymentReady} /></main>
      </div>
    </AccountProvider>
  );
}
