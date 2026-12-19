"use client";
import { useEffect, useMemo, useState } from "react";
import { SITE } from "@/config/site";
import { track } from "@/lib/analytics";
import Link from "next/link";
import { motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useAccount } from "@/lib/store/AccountProvider";
import { hasAccess } from "@/lib/store/types";
import { byId } from "@/lib/program/exercises";
import { badges, recommendations, stats, weeklySessions, weeklyStreak } from "@/lib/gamification";
import { schedule, WEEKDAY_SHORT } from "@/lib/program/schedule";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { ButtonLink } from "@/components/ui/Button";
import { BarChart, CountUp, Emo, GlowCard, Ring, Stagger, staggerItem } from "@/components/ui/fx";
import { PageSkeleton } from "../Paywall";
import { fmtTarget } from "@/components/program/ProgramTimeline";
import { nextSession } from "../nextSession";
import { EXERCISE_LABEL } from "@/components/analysis/ReportView";
import { ChallengeCard } from "../Motivation";
import { cn } from "@/lib/cn";

/** Back from Whop: access opens when the webhook arrives (a few seconds), so the account is re-read until then. */
function PaymentReturn() {
  const { data, refresh } = useAccount();
  const ok = hasAccess(data.subscription);
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (ok) { track("payment_success", {}); return; }
    let n = 0;
    const id = setInterval(() => { if (++n > 30) { clearInterval(id); setLate(true); } else refresh(); }, 2000);
    return () => clearInterval(id);
  }, [ok, refresh]);
  if (ok) return <p role="status" className="rounded-2xl border border-volt/40 bg-volt/[0.06] p-4"><Emo>🎉</Emo> Paiement confirmé. Bienvenue, ton accès est ouvert !</p>;
  return <p role="status" className="rounded-2xl border border-amber-300/40 bg-amber-300/[0.06] p-4 text-amber-100">{late ? <>Nous n’avons pas encore reçu la confirmation de ton paiement. Ne paie pas une deuxième fois : recharge la page dans quelques minutes ou écris-nous à {SITE.contactEmail}.</> : "Vérification de ton paiement en cours… Ton accès s’ouvre automatiquement."}</p>;
}

/** Overview (Vue d'ensemble): every widget is computed from the account's real data. */
export function TodayPage() {
  const { data, loading, base, user } = useAccount();
  const sp = useSearchParams();
  const paid = sp.get("checkout") === "success";
  const week = useMemo(() => schedule(data, (() => { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })(), 7), [data]);
  if (loading) return <PageSkeleton />;
  const access = hasAccess(data.subscription);
  const next = nextSession(data);
  const st = stats(data);
  const streak = weeklyStreak(data);
  const bars = weeklySessions(data, 8);
  const earned = badges(data);
  const recos = recommendations(data, base);
  const h = new Date().getHours();
  const greeting = h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir";
  const name = user?.firstName || user?.email?.split("@")[0];

  return (
    <div className="space-y-6">
      {paid && <PaymentReturn />}
      {sp.get("checkout") === "dev" && <p role="status" className="rounded-2xl border border-amber-300/40 p-4 text-amber-100">Accès de test activé (mode développement, aucun paiement).</p>}

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Vue d’ensemble</p>
          <h1 className="display mt-2 text-5xl sm:text-7xl">{greeting}{name ? <>, <span className="text-volt">{name}</span></> : ""} <Emo>👋</Emo></h1>
          <p className="mt-2 text-bone/65">{streak.thisCount >= streak.goal ? "Objectif de la semaine atteint. Belle régularité." : next ? `Encore ${streak.goal - streak.thisCount} séance${streak.goal - streak.thisCount > 1 ? "s" : ""} pour ton objectif de la semaine.` : "Commence par générer ton programme."}</p>
        </div>
        {access && next && <ButtonLink href={`${base}/seance/${next.weekIdx}-${next.session.id}`} size="lg" arrow>Lancer la séance</ButtonLink>}
      </motion.div>

      {!access && (
        <GlowCard className="flex flex-wrap items-center justify-between gap-4 border-volt/40 p-6">
          <div><p className="text-lg font-semibold"><Emo>🔓</Emo> Ton compte est créé.</p><p className="mt-1 text-bone/70">Avec l’abonnement : séances guidées, rapport complet de tes analyses, suivi et coach.</p></div>
          <div className="flex flex-wrap gap-3"><ButtonLink href="/abonnement" arrow>Voir les offres</ButtonLink><ButtonLink href={`${base}/analyses`} variant="outline">Mes analyses</ButtonLink></div>
        </GlowCard>
      )}

      {access && !data.program && (
        <GlowCard className="p-6">
          <p className="text-lg font-semibold"><Emo>🧩</Emo> Crée ton programme</p>
          <p className="mt-1 text-bone/70">Quelques questions pour un plan adapté à ton temps et ton matériel.</p>
          <ButtonLink href={`${base}/programme`} className="mt-4" arrow>Commencer</ButtonLink>
        </GlowCard>
      )}

      {/* KPIs */}
      <Stagger className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([["🏋️", "Séances", st.sessions, ""], ["⏱️", "Minutes d’effort", st.minutes, ""], ["🔁", "Répétitions", st.reps, ""], ["🔥", "Semaines d’affilée", streak.current, ""]] as const).map(([e, l, v]) => (
          <motion.div key={l} variants={staggerItem}>
            <GlowCard className="p-5"><div className="flex items-center justify-between"><p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{l}</p><Emo>{e}</Emo></div><p className="display mt-2 text-5xl"><CountUp value={v} /></p></GlowCard>
          </motion.div>
        ))}
      </Stagger>

      {access && next && (
        <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
          <GlowCard as="section" className="overflow-hidden" aria-labelledby="next-title">
            <div className="flex flex-wrap items-end justify-between gap-4 p-6">
              <div>
                <p className="eyebrow !text-volt">{next.done ? "Programme terminé · séance libre" : `Prochaine séance · semaine ${next.weekIdx + 1}`}</p>
                <h2 id="next-title" className="display mt-2 text-5xl">{next.session.title}</h2>
                <p className="mt-1 text-bone/70">{next.session.focus} · ~{next.session.estMinutes} min · {next.session.items.length} exercices</p>
              </div>
              <ButtonLink href={`${base}/entrainement`} variant="outline" arrow>Détails</ButtonLink>
            </div>
            <ul className="grid gap-px border-t border-line bg-line sm:grid-cols-2">
              {next.session.items.filter((it) => (it.phase ?? "main") === "main").slice(0, 6).map((it, i) => {
                const ex = byId(it.exerciseId)!;
                return (
                  <li key={i} className="flex items-center gap-4 bg-ink-2 p-4">
                    <ExerciseDemo demo={ex.demo} skeleton={false} className="h-16 w-20 shrink-0 rounded-xl" label={ex.name} />
                    <div className="min-w-0"><p className="truncate font-semibold">{ex.name}</p><p className="font-mono text-xs text-mute">{it.sets} × {fmtTarget(it)} · repos {it.rest} s</p></div>
                  </li>
                );
              })}
            </ul>
          </GlowCard>
          <GlowCard as="section" className="flex flex-col items-center justify-center p-6 text-center">
            <p className="eyebrow">Objectif hebdomadaire</p>
            <div className="mt-4"><Ring value={streak.thisCount / streak.goal} size={150} stroke={12} label={`${streak.thisCount} séances sur ${streak.goal}`}><span className="display text-5xl tabular">{streak.thisCount}<span className="text-bone/35">/{streak.goal}</span></span><span className="text-xs text-mute">séances</span></Ring></div>
            <div className="mt-5 grid w-full grid-cols-7 gap-1">
              {week.map((d) => (
                <div key={d.key} className="flex flex-col items-center gap-1">
                  <span className="font-mono text-[10px] text-mute">{WEEKDAY_SHORT[d.weekday].slice(0, 1)}</span>
                  <span className={cn("flex h-7 w-7 items-center justify-center rounded-full text-[11px]", d.logs.length ? "bg-volt text-ink" : d.planned ? "border border-volt/60 text-volt" : "border border-line text-mute", d.isToday && "ring-2 ring-bone/50")} title={d.planned?.session.title}>{d.logs.length ? "✓" : d.date.getDate()}</span>
                </div>
              ))}
            </div>
            <Link href={`${base}/calendrier`} className="mt-4 text-sm text-bone/70 underline hover:text-volt">Ouvrir le calendrier</Link>
          </GlowCard>
        </div>
      )}

      {access && (
        <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
          <GlowCard as="section" className="p-6">
            <div className="flex items-center justify-between"><p className="eyebrow">Activité · 8 dernières semaines</p><Link href={`${base}/progression`} className="text-sm text-bone/70 hover:text-volt">Progression →</Link></div>
            <div className="mt-4"><BarChart data={bars} unit=" séance(s)" empty="Ta courbe démarre à ta première séance enregistrée." /></div>
          </GlowCard>
          <ChallengeCard />
        </div>
      )}

      {recos.length > 0 && (
        <section>
          <h2 className="eyebrow mb-3">Recommandé pour toi</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {recos.map((r) => (
              <GlowCard key={r.title} tilt className="flex flex-col p-5">
                <Emo className="text-3xl">{r.emoji}</Emo>
                <p className="mt-3 font-semibold">{r.title}</p>
                <p className="mt-1 line-clamp-3 flex-1 text-sm text-bone/65">{r.detail}</p>
                <Link href={r.href} className="focus-ring mt-4 inline-flex min-h-10 items-center self-start rounded-full border border-line px-4 text-sm hover:border-volt hover:text-volt">{r.cta} →</Link>
              </GlowCard>
            ))}
          </div>
        </section>
      )}

      {access && (
        <div className="grid gap-4 xl:grid-cols-2">
          <GlowCard as="section" className="p-6">
            <div className="flex items-center justify-between"><p className="eyebrow">Récompenses</p><p className="font-mono text-xs text-mute">{earned.filter((b) => b.earned).length}/{earned.length}</p></div>
            <ul className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {earned.slice(0, 8).map((b) => (
                <li key={b.id} title={b.detail} className={cn("group relative flex flex-col items-center rounded-2xl border p-3 text-center transition-transform hover:-translate-y-0.5", b.earned ? "border-volt/40 bg-volt/[0.06]" : "border-line")}>
                  <span aria-hidden className={cn("text-3xl transition-transform group-hover:scale-110", !b.earned && "opacity-30 grayscale")}>{b.emoji}</span>
                  <span className="mt-1 text-[11px] font-semibold leading-tight">{b.title}</span>
                  {!b.earned && <span className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-line" aria-label={`${Math.round(b.progress * 100)} %`}><span className="block h-full bg-volt/70" style={{ width: `${b.progress * 100}%` }} /></span>}
                  <span className="sr-only">{b.earned ? "obtenu" : "non obtenu"} · {b.detail}</span>
                </li>
              ))}
            </ul>
          </GlowCard>
          <GlowCard as="section" className="p-6">
            <p className="eyebrow">Historique des séances</p>
            {data.logs.length === 0 ? <p className="mt-4 text-sm text-mute">Aucune séance enregistrée pour l’instant.</p> : (
              <ul className="mt-3 divide-y divide-line">
                {data.logs.slice(0, 5).map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                    <span className="min-w-0"><span className="block truncate font-semibold">{l.title}</span><span className="text-xs text-mute">{new Date(l.createdAt).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} · {l.durationMin} min</span></span>
                    <span className="shrink-0 rounded-full bg-volt/10 px-2.5 py-1 font-mono text-xs text-volt">{l.items.reduce((x, i) => x + i.sets.filter((s) => s.done > 0).length, 0)} séries</span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 border-t border-line pt-4">
              <p className="eyebrow">Dernière analyse</p>
              {data.analyses[0] ? (
                <Link href={`${base}/analyses/${data.analyses[0].id}`} className="mt-2 block hover:text-volt">
                  <p className="font-semibold">{data.analyses[0].exercise ? EXERCISE_LABEL[data.analyses[0].exercise] : "—"}</p>
                  <p className="text-sm text-mute">{data.analyses[0].result.observations.find((o) => o.kind === "improve")?.title ?? "Aucun point à travailler relevé"}</p>
                </Link>
              ) : <p className="mt-2 text-sm text-mute">Aucune analyse pour l’instant. <Link href={`${base}/analyser`} className="underline hover:text-volt">Analyser un mouvement</Link></p>}
            </div>
          </GlowCard>
        </div>
      )}
    </div>
  );
}
