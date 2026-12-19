"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import type { Metrics } from "@/lib/admin/metrics";
import { BarChart, CountUp, GlowCard } from "@/components/ui/fx";
import { cn } from "@/lib/cn";

type Subs = { active: number; pastDue: number; canceled: number; monthly: number; annual: number } | null;

function Kpi({ label, value, hint, emoji, decimals = 0, suffix = "", na }: { label: string; value: number | null; hint?: string; emoji: string; decimals?: number; suffix?: string; na?: string }) {
  return (
    <GlowCard className="p-5">
      <div className="flex items-center justify-between"><p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{label}</p><span aria-hidden>{emoji}</span></div>
      <p className="display mt-2 text-4xl sm:text-5xl">{value === null ? <span className="text-2xl text-mute">{na ?? "—"}</span> : <CountUp value={value} decimals={decimals} suffix={suffix} />}</p>
      {hint && <p className="mt-1 text-xs text-mute">{hint}</p>}
    </GlowCard>
  );
}

export function AdminDashboard({ m, days, periods, source, error, revenue, subs, activeAccounts, generatedAt }: { m: Metrics; days: number; periods: number[]; source: "supabase" | "memory" | "none"; error: string | null; revenue: { amount: number; currency: string; invoices: number } | null; subs: Subs; activeAccounts: { d7: number | null; d30: number | null }; generatedAt: string }) {
  const router = useRouter();
  const [auto, setAuto] = useState(true);
  useEffect(() => { if (!auto) return; const id = setInterval(() => router.refresh(), 30000); return () => clearInterval(id); }, [auto, router]);
  const maxFunnel = Math.max(1, m.funnel[0].value);
  const [tab, setTab] = useState<"dropoff" | "pages" | "errors">("dropoff");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Tableau de bord administrateur</p>
          <h1 className="display mt-2 text-5xl sm:text-6xl">Statistiques</h1>
          <p className="mt-1 text-xs text-mute" suppressHydrationWarning>Mis à jour {new Date(generatedAt).toLocaleTimeString("fr-FR")} · source : {source === "supabase" ? "Supabase (table events)" : source === "memory" ? "mémoire du serveur local (développement, événements réels de cette session)" : "aucune (Supabase non configuré)"}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Période" className="inline-flex rounded-full border border-line p-1">
            {periods.map((p) => <Link key={p} href={`/admin?p=${p}`} aria-current={p === days ? "true" : undefined} className={cn("focus-ring rounded-full px-3 py-1.5 text-sm", p === days ? "bg-volt text-ink" : "text-bone/70 hover:text-bone")}>{p === 1 ? "24 h" : `${p} j`}</Link>)}
          </div>
          <button type="button" role="switch" aria-checked={auto} onClick={() => setAuto(!auto)} className={cn("focus-ring rounded-full border px-3 py-1.5 text-sm", auto ? "border-volt/50 text-volt" : "border-line text-bone/70")}>{auto ? "● Actualisation auto" : "Actualisation auto"}</button>
        </div>
      </div>

      {error && <p role="alert" className="rounded-2xl border border-flare/40 bg-flare/[0.06] p-4 text-sm text-flare">Lecture des événements impossible : {error}</p>}
      {source === "none" && <p className="rounded-2xl border border-amber-300/40 bg-amber-300/[0.06] p-4 text-sm text-amber-100">Aucune source de données : configure Supabase et exécute la migration 0003_events.sql pour enregistrer les statistiques.</p>}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi emoji="👀" label="Visiteurs" value={m.visitors} hint={`uniques · ${days === 1 ? "24 h" : `${days} jours`}`} />
        <Kpi emoji="🟢" label="En temps réel" value={m.realtime} hint="actifs ces 5 dernières minutes" />
        <Kpi emoji="📝" label="Questionnaires" value={m.started} hint={`${m.completed} terminés · ${m.rates.funnel ?? "—"} %`} />
        <Kpi emoji="✍️" label="Inscriptions" value={m.signups} hint={`${m.rates.signup ?? "—"} % des visiteurs`} />
        <Kpi emoji="💳" label="Abonnements actifs" value={subs?.active ?? null} na="Supabase requis" hint={subs ? `${subs.monthly} mensuels · ${subs.annual} annuels · ${subs.pastDue} en échec` : undefined} />
        <Kpi emoji="📈" label="Conversion" value={m.rates.overall} suffix=" %" decimals={1} na="—" hint="visiteurs → paiements (événements)" />
        <Kpi emoji="💶" label="Revenus encaissés" value={revenue ? revenue.amount : null} decimals={2} suffix={revenue ? ` ${revenue.currency === "EUR" ? "€" : revenue.currency}` : ""} na="Supabase requis" hint={revenue ? `${revenue.invoices} paiement(s) · Whop, avant frais` : undefined} />
        <Kpi emoji="🏃" label="Utilisateurs actifs" value={activeAccounts.d7 ?? (source === "memory" ? m.active7 : null)} na="Supabase requis" hint={activeAccounts.d7 !== null ? `7 j (séances) · ${activeAccounts.d30 ?? "—"} sur 30 j` : "7 j · visiteurs de l’espace membre"} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <GlowCard className="p-6">
          <p className="eyebrow">Visiteurs uniques par jour</p>
          <div className="mt-4"><BarChart data={m.perDay.slice(-Math.min(days === 1 ? 7 : days, 31))} unit=" visiteur(s)" height={180} empty="Aucune visite sur la période." /></div>
        </GlowCard>
        <GlowCard className="p-6">
          <p className="eyebrow">Entonnoir de conversion</p>
          <ol className="mt-4 space-y-2.5">
            {m.funnel.map((s, i) => (
              <li key={s.label}>
                <div className="flex justify-between text-sm"><span>{s.label}</span><span className="font-mono tabular">{s.value}{i > 0 && m.funnel[i - 1].value > 0 ? <span className="text-mute"> · {Math.round((s.value / m.funnel[i - 1].value) * 100)} %</span> : null}</span></div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-volt" initial={{ width: 0 }} animate={{ width: `${(s.value / maxFunnel) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.06 }} /></div>
              </li>
            ))}
          </ol>
        </GlowCard>
      </div>

      <GlowCard className="p-6">
        <div role="tablist" aria-label="Détails" className="flex flex-wrap gap-2">
          {([["dropoff", `Abandons par question (${m.dropoff.length})`], ["pages", "Pages les plus vues"], ["errors", `Erreurs techniques (${m.errors.total})`]] as const).map(([k, l]) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("focus-ring rounded-full border px-4 py-2 text-sm", tab === k ? "border-volt bg-volt/10" : "border-line text-bone/70")}>{l}</button>
          ))}
        </div>
        <div className="mt-5 overflow-x-auto">
          {tab === "dropoff" && (m.dropoff.length ? (
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="font-mono text-[10px] uppercase tracking-[0.12em] text-mute"><tr><th className="py-2">Étape</th><th>Question</th><th className="text-right">Sessions</th><th className="text-right">Perdues</th><th className="w-1/3 pl-4">Rétention</th></tr></thead>
              <tbody className="divide-y divide-line">
                {m.dropoff.map((d) => (
                  <tr key={d.step}><td className="py-2 font-mono">{d.step}</td><td>{d.key}</td><td className="text-right tabular">{d.sessions}</td><td className={cn("text-right tabular", d.lost > 0 && "text-flare")}>{d.lost > 0 ? `−${d.lost}` : "0"}</td>
                    <td className="pl-4"><div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full bg-volt" style={{ width: `${(d.sessions / Math.max(1, m.dropoff[0].sessions)) * 100}%` }} /></div></td></tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-sm text-mute">Aucune donnée de questionnaire sur la période.</p>)}
          {tab === "pages" && (m.topPages.length ? (
            <table className="w-full min-w-[400px] text-left text-sm"><thead className="font-mono text-[10px] uppercase tracking-[0.12em] text-mute"><tr><th className="py-2">Page</th><th className="text-right">Vues</th></tr></thead>
              <tbody className="divide-y divide-line">{m.topPages.map((p) => <tr key={p.path}><td className="py-2 font-mono">{p.path}</td><td className="text-right tabular">{p.views}</td></tr>)}</tbody></table>
          ) : <p className="text-sm text-mute">Aucune vue sur la période.</p>)}
          {tab === "errors" && (m.errors.list.length ? (
            <table className="w-full min-w-[520px] text-left text-sm"><thead className="font-mono text-[10px] uppercase tracking-[0.12em] text-mute"><tr><th className="py-2">Date</th><th>Type</th><th>Code</th><th>Page</th></tr></thead>
              <tbody className="divide-y divide-line">{m.errors.list.map((e, i) => <tr key={i}><td className="py-2 font-mono text-xs" suppressHydrationWarning>{new Date(e.at).toLocaleString("fr-FR")}</td><td>{e.name === "analysis_error" ? "Analyse vidéo" : "Navigateur"}</td><td className="font-mono">{e.code}</td><td className="font-mono text-xs">{e.path}</td></tr>)}</tbody></table>
          ) : <p className="text-sm text-mute">Aucune erreur enregistrée sur la période. <span aria-hidden>✅</span></p>)}
        </div>
      </GlowCard>
      <p className="text-xs text-mute">{m.eventsCount.toLocaleString("fr-FR")} événements sur la période. Aucune adresse IP, aucune donnée de santé ni vidéo n’est collectée.</p>
    </div>
  );
}
