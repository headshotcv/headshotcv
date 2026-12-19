import { listContent } from "@/lib/admin/store";
import { OffersAdmin } from "@/components/admin/ContentAdmin";
import { PLANS, formatPrice } from "@/config/pricing";
export const dynamic = "force-dynamic";
const env = (k: string) => Boolean(process.env[k]);
export default async function Page() {
  const rows = await listContent("offer").catch(() => []);
  const checks = ["WHOP_API_KEY", "WHOP_ACCOUNT_ID", "WHOP_PLAN_MONTHLY", "WHOP_PLAN_ANNUAL", "WHOP_WEBHOOK_SECRET"].map((k): [string, boolean] => [k, env(k)]);
  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Abonnements</p><h1 className="display mt-2 text-5xl sm:text-6xl">Offres</h1></div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="fx-card rounded-[24px] p-6">
          <p className="eyebrow">Offres affichées aujourd’hui</p>
          <ul className="mt-4 space-y-2 text-sm">{Object.values(PLANS).map((p) => <li key={p.id} className="flex justify-between"><span>{p.label}</span><span className="font-mono">{formatPrice(p.price)} {p.periodShort}</span></li>)}</ul>
          <p className="mt-4 text-xs text-mute">Source : src/config/pricing.ts. Le montant réellement facturé est celui des plans Whop ; garde-les identiques.</p>
        </section>
        <section className="fx-card rounded-[24px] p-6">
          <p className="eyebrow">Configuration Whop (serveur)</p>
          <ul className="mt-4 space-y-2 text-sm">{checks.map(([k, ok]) => <li key={k} className="flex justify-between gap-3"><span className="font-mono">{k}</span><span className={ok ? "text-volt" : "text-flare"}>{ok ? "✓ définie" : "✗ manquante"}</span></li>)}</ul>
          <p className="mt-4 text-xs text-mute">Environnement : {process.env.WHOP_ENVIRONMENT === "sandbox" ? "sandbox (paiements fictifs)" : "production (paiements réels)"}. Les valeurs ne sont jamais affichées.</p>
        </section>
      </div>
      <p className="rounded-2xl border border-amber-300/40 bg-amber-300/[0.06] p-4 text-sm text-amber-100">Espace de préparation : les offres ci-dessous sont des fiches (nom, description, prix envisagé, plan Whop). Elles ne modifient ni la page d’abonnement ni la facturation tant que tu ne demandes pas leur mise en ligne.</p>
      <OffersAdmin initial={rows} />
    </div>
  );
}
