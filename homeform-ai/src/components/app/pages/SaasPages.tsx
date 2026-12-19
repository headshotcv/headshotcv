"use client";
/** New dashboard sections: today's workout, calendar, subscription, settings. Real data only. */
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useAccount } from "@/lib/store/AccountProvider";
import { hasAccess } from "@/lib/store/types";
import { schedule, WEEKDAY_SHORT, type DayPlan } from "@/lib/program/schedule";
import { getExercise } from "@/lib/catalog";
import { byId } from "@/lib/program/exercises";
import { PLANS, INCLUDED, formatPrice } from "@/config/pricing";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { fmtTarget } from "@/components/program/ProgramTimeline";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Emo, GlowCard, Ring } from "@/components/ui/fx";
import { CoachBubble, VoiceToggle } from "@/components/coach/CoachVoice";
import { speak, voiceSupported, COACH } from "@/lib/voice";
import { clearVideos } from "@/lib/store/videoStore";
import { PageSkeleton, PageTitle, Paywall } from "../Paywall";
import { nextSession } from "../nextSession";
import { cn } from "@/lib/cn";

/* ------------------------------------------------------------------ Entraînement du jour */

export function TodayWorkoutPage() {
  return <Paywall feature="Entraînement du jour"><TodayWorkout /></Paywall>;
}

function TodayWorkout() {
  const { data, base } = useAccount();
  const next = nextSession(data);
  const days = useMemo(() => schedule(data, new Date(), 7), [data]);
  if (!next) return <EmptyProgram base={base} />;
  const today = days[0];
  const doneToday = today.logs.length > 0;
  const s = next.session;
  const phases = { warmup: s.items.filter((i) => i.phase === "warmup"), main: s.items.filter((i) => (i.phase ?? "main") === "main"), cooldown: s.items.filter((i) => i.phase === "cooldown") };
  const hero = getExercise(phases.main[0]?.exerciseId ?? "");
  const upcoming = days.find((d) => d.planned && !d.isToday);
  return (
    <div className="space-y-6">
      <PageTitle eyebrow={doneToday ? "Séance du jour terminée ✓" : today.planned ? "Prévu aujourd’hui" : "Jour de repos prévu · tu peux quand même t’entraîner"} title="Entraînement du jour" />
      <GlowCard className="grid overflow-hidden lg:grid-cols-[1.15fr_1fr]">
        <div className="relative min-h-64">
          <ExerciseDemo demo={hero?.demo} className="absolute inset-0" label={hero?.name ?? s.title} />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-ink/80" />
        </div>
        <div className="flex flex-col p-6 sm:p-8">
          <p className="eyebrow !text-volt">{next.done ? "Programme terminé · séance libre" : `Semaine ${next.weekIdx + 1} · séance ${(next.completed % data.program!.profile.days) + 1}`}</p>
          <h2 className="display mt-2 text-5xl sm:text-6xl">{s.title}</h2>
          <p className="mt-1 text-bone/70">{s.focus}</p>
          <div className="mt-6 grid grid-cols-3 gap-2 text-center">
            {[["⏱️", `~${s.estMinutes}`, "minutes"], ["🏋️", String(phases.main.length), "exercices"], ["🔁", String(phases.main.reduce((x, i) => x + i.sets, 0)), "séries"]].map(([e, v, l]) => (
              <div key={l} className="rounded-2xl border border-line p-3"><Emo>{e}</Emo><p className="display mt-1 text-3xl tabular">{v}</p><p className="text-[11px] text-mute">{l}</p></div>
            ))}
          </div>
          <div className="mt-6"><CoachBubble text={doneToday ? "Séance du jour faite. La récupération fait partie du progrès." : COACH.ready} speakIt={false} /></div>
          <ButtonLink href={`${base}/seance/${next.weekIdx}-${s.id}`} size="lg" arrow className="mt-6 w-full">{doneToday ? "Refaire une séance" : "Lancer la séance guidée"}</ButtonLink>
        </div>
      </GlowCard>

      <section className="grid gap-4 lg:grid-cols-3">
        {([["warmup", "🔥", "Échauffement"], ["main", "💪", "Bloc principal"], ["cooldown", "🧘", "Retour au calme"]] as const).map(([k, e, t]) => (
          <GlowCard key={k} className="p-5">
            <p className="flex items-center gap-2 font-semibold"><Emo>{e}</Emo>{t}<span className="ml-auto font-mono text-xs text-mute">{phases[k].length} exercice{phases[k].length > 1 ? "s" : ""}</span></p>
            <ul className="mt-4 space-y-3">
              {phases[k].length === 0 && <li className="text-sm text-mute">Aucun pour cette séance.</li>}
              {phases[k].map((it, i) => { const ex = byId(it.exerciseId); return (
                <li key={i} className="flex items-center gap-3">
                  <ExerciseDemo demo={ex?.demo} skeleton={false} className="h-12 w-16 shrink-0 rounded-lg" label={ex?.name ?? ""} />
                  <span className="min-w-0"><Link href={`${base}/exercices/${it.exerciseId}`} className="block truncate text-sm font-semibold hover:text-volt">{ex?.name}</Link><span className="font-mono text-[11px] text-mute">{it.sets} × {fmtTarget(it)}{it.load ? ` · ${it.load}` : ""}</span></span>
                </li>
              ); })}
            </ul>
          </GlowCard>
        ))}
      </section>
      {upcoming?.planned && <p className="text-sm text-mute">Prochaine séance prévue : <span className="text-bone">{upcoming.date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span> · {upcoming.planned.session.title}</p>}
    </div>
  );
}

function EmptyProgram({ base }: { base: string }) {
  return (
    <GlowCard className="mx-auto max-w-xl p-8 text-center">
      <Emo className="text-5xl">🧩</Emo>
      <h1 className="display mt-4 text-5xl">Pas encore de programme</h1>
      <p className="mt-3 text-bone/70">Quelques questions suffisent pour générer un programme adapté à ton matériel et à ton temps.</p>
      <ButtonLink href={`${base}/programme`} size="lg" arrow className="mt-6">Créer mon programme</ButtonLink>
    </GlowCard>
  );
}

/* ------------------------------------------------------------------ Calendrier */

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

export function CalendarPage() {
  return <Paywall feature="Calendrier"><Calendar /></Paywall>;
}

function Calendar() {
  const { data, base } = useAccount();
  const [offset, setOffset] = useState(0);
  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const first = new Date(month); first.setDate(1 - ((month.getDay() + 6) % 7)); // Monday before the 1st
  const grid = useMemo(() => {
    // planned sessions must be assigned from today forward, so compute from today and merge
    const fromToday = schedule(data, now, 120);
    const planned = new Map(fromToday.map((d) => [d.key, d]));
    const past = schedule(data, first, 42);
    return past.map((d) => planned.get(d.key) ?? d);
  }, [data, offset]); // eslint-disable-line react-hooks/exhaustive-deps
  const [sel, setSel] = useState<DayPlan | null>(null);
  const selected = sel ?? grid.find((d) => d.isToday) ?? null;
  const monthLogs = data.logs.filter((l) => { const d = new Date(l.createdAt); return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear(); });
  const plannedCount = grid.filter((d) => d.planned && d.date.getMonth() === month.getMonth()).length;

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Planning" title="Calendrier" />
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <GlowCard className="p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => { setOffset(offset - 1); setSel(null); }} className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-line hover:border-bone/40" aria-label="Mois précédent">‹</button>
            <h2 className="display text-3xl capitalize sm:text-4xl" aria-live="polite">{MONTHS[month.getMonth()]} {month.getFullYear()}</h2>
            <button type="button" onClick={() => { setOffset(offset + 1); setSel(null); }} className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-line hover:border-bone/40" aria-label="Mois suivant">›</button>
          </div>
          <div className="mt-5 grid grid-cols-7 gap-1 text-center font-mono text-[10px] uppercase text-mute">{WEEKDAY_SHORT.map((d) => <span key={d}>{d}</span>)}</div>
          <AnimatePresence mode="wait">
            <motion.div key={offset} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="mt-2 grid grid-cols-7 gap-1">
              {grid.map((d) => {
                const inMonth = d.date.getMonth() === month.getMonth();
                const done = d.logs.length > 0;
                return (
                  <button key={d.key} type="button" onClick={() => setSel(d)} aria-pressed={selected?.key === d.key} aria-label={`${d.date.toLocaleDateString("fr-FR", { dateStyle: "full" })}${done ? ", séance réalisée" : d.planned ? `, prévu : ${d.planned.session.title}` : ""}`}
                    className={cn("focus-ring relative flex aspect-square min-w-0 flex-col items-center justify-center rounded-xl border text-sm transition-colors sm:aspect-[1.1]",
                      !inMonth && "opacity-30", done ? "border-volt bg-volt text-ink" : d.planned ? "border-volt/50 bg-volt/[0.07]" : "border-transparent hover:border-line",
                      d.isToday && !done && "ring-2 ring-volt/70", selected?.key === d.key && "outline outline-2 outline-bone/60")}>
                    <span className="font-semibold tabular">{d.date.getDate()}</span>
                    {done ? <span className="text-[10px] font-bold" aria-hidden>✓</span> : d.planned ? <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-volt" aria-hidden /> : null}
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-mute">
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-volt" />Séance réalisée</span>
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-volt/50 bg-volt/10" />Séance prévue</span>
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded ring-2 ring-volt/70" />Aujourd’hui</span>
          </div>
        </GlowCard>
        <div className="space-y-4">
          <GlowCard className="grid grid-cols-2 gap-3 p-5">
            <div><p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Réalisées ce mois</p><p className="display mt-1 text-5xl tabular text-volt">{monthLogs.length}</p></div>
            <div><p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Prévues</p><p className="display mt-1 text-5xl tabular">{plannedCount}</p></div>
          </GlowCard>
          <AnimatePresence mode="wait">
            {selected && (
              <motion.div key={selected.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <GlowCard className="p-5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{selected.date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>
                  {selected.logs.map((l) => (
                    <div key={l.id} className="mt-3 rounded-2xl border border-volt/40 bg-volt/[0.05] p-4">
                      <p className="font-semibold"><Emo>✅</Emo> {l.title}</p>
                      <p className="mt-1 text-sm text-bone/70">{l.durationMin} min · {l.items.reduce((x, i) => x + i.sets.filter((s) => s.done > 0).length, 0)} séries</p>
                      <ul className="mt-2 space-y-1 text-sm">{l.items.slice(0, 6).map((i, k) => <li key={k} className="flex justify-between gap-2"><span className="truncate">{byId(i.exerciseId)?.name ?? i.exerciseId}</span><span className="shrink-0 font-mono text-xs text-mute">{i.sets.map((s) => s.done).join(" · ")}</span></li>)}</ul>
                    </div>
                  ))}
                  {selected.planned && (
                    <div className="mt-3">
                      <p className="display text-3xl">{selected.planned.session.title}</p>
                      <p className="text-sm text-bone/70">{selected.planned.session.focus} · ~{selected.planned.session.estMinutes} min</p>
                      <ButtonLink href={`${base}/seance/${selected.planned.slug}`} arrow className="mt-4 w-full">Lancer cette séance</ButtonLink>
                    </div>
                  )}
                  {!selected.logs.length && !selected.planned && <p className="mt-3 text-sm text-bone/65">{selected.past ? "Aucune séance ce jour-là." : "Jour de repos prévu. Le repos fait partie de la progression."}</p>}
                </GlowCard>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Mon abonnement */

export function SubscriptionPage() {
  const { user, data, loading, repo, refresh, demo } = useAccount();
  const [msg, setMsg] = useState<string | null>(null);
  if (loading) return <PageSkeleton />;
  const s = data.subscription;
  const on = hasAccess(s);
  async function portal() {
    const r = await fetch("/api/billing-portal", { method: "POST" });
    const j = await r.json();
    if (r.ok) window.location.href = j.url; else setMsg(j.error);
  }
  return (
    <div className="max-w-4xl space-y-6">
      <PageTitle eyebrow="Compte" title="Mon abonnement" />
      <GlowCard className="grid gap-6 p-6 sm:p-8 md:grid-cols-[auto_1fr]">
        <Ring value={on ? 1 : 0} size={120} label={on ? "Abonnement actif" : "Aucun abonnement"}><Emo className="text-4xl">{on ? "✅" : "🔒"}</Emo></Ring>
        <div>
          <p className="eyebrow">{on ? "Actif" : "Statut"}</p>
          {on ? (
            <>
              <p className="mt-2 text-2xl font-semibold">{s.status === "dev" ? "Accès de test (développement)" : `${s.plan ? PLANS[s.plan].label : "Actif"}${s.plan ? ` · ${formatPrice(PLANS[s.plan].price)} ${PLANS[s.plan].period}` : ""}`}</p>
              {s.currentPeriodEnd && <p className="mt-1 text-sm text-bone/70">{s.cancelAtPeriodEnd ? "Se termine le" : "Prochain renouvellement le"} {new Date(s.currentPeriodEnd).toLocaleDateString("fr-FR", { dateStyle: "long" })}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {s.status !== "dev" && <Button variant="outline" size="sm" onClick={portal}>Gérer, changer ou résilier</Button>}
                {s.status === "dev" && !demo && <Button variant="outline" size="sm" onClick={async () => { await repo.setDevSubscription(user!, { status: "none" }); await refresh(); }}>Désactiver l’accès de test</Button>}
              </div>
            </>
          ) : (
            <>
              <p className="mt-2 text-bone/75">{s.status === "past_due" ? "Paiement en échec : mets à jour ton moyen de paiement." : s.status === "canceled" ? "Abonnement résilié." : "Aucun abonnement actif."}</p>
              <div className="mt-4">{s.status === "past_due" ? <Button size="sm" onClick={portal}>Mettre à jour</Button> : <ButtonLink href="/abonnement" arrow>Voir les offres</ButtonLink>}</div>
            </>
          )}
          {msg && <p role="alert" className="mt-3 text-sm text-flare">{msg}</p>}
        </div>
      </GlowCard>
      <GlowCard className="p-6">
        <p className="eyebrow">Inclus dans l’abonnement</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">{INCLUDED.map((f) => <li key={f} className="flex gap-3 text-sm"><span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs", on ? "bg-volt text-ink" : "bg-volt/15 text-volt")}>✓</span>{f}</li>)}</ul>
      </GlowCard>
      <p className="text-xs text-mute">Paiements gérés par Stripe. Factures et moyen de paiement accessibles depuis « Gérer ». Résiliation à tout moment, effet à la fin de la période en cours.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ Paramètres */

export function SettingsPage() {
  const { user, data, loading, repo, refresh } = useAccount();
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  if (loading) return <PageSkeleton />;
  function exportData() {
    const blob = new Blob([JSON.stringify({ user, ...data }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "homeform-mes-donnees.json"; a.click();
  }
  return (
    <div className="max-w-3xl space-y-6">
      <PageTitle eyebrow="Compte" title="Paramètres" />
      <GlowCard className="p-6">
        <p className="eyebrow">Coach vocal</p>
        <p className="mt-3 text-bone/75">Pendant les séances guidées, le coach annonce les exercices, les séries et les temps de repos. Il utilise la voix de synthèse de ton appareil : gratuit, sans service externe.</p>
        {voiceSupported() ? (
          <div className="mt-4 flex flex-wrap items-center gap-3"><VoiceToggle /><Button variant="outline" size="sm" onClick={() => speak(COACH.ready, { force: true })}>Écouter un exemple</Button></div>
        ) : <p className="mt-4 text-sm text-mute">La synthèse vocale n’est pas disponible dans ce navigateur. Les messages du coach restent affichés à l’écran.</p>}
      </GlowCard>
      <GlowCard className="p-6">
        <p className="eyebrow">Coach IA</p>
        <p className="mt-3 text-bone/75">Partage de ton programme et de tes séances avec le coach IA : <strong className="text-bone">{data.coachConsent ? "activé" : "désactivé"}</strong>.</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={async () => { await repo.setCoachConsent(user!, !data.coachConsent); await refresh(); }}>{data.coachConsent ? "Désactiver le partage" : "Activer le partage"}</Button>
      </GlowCard>
      <GlowCard className="p-6">
        <p className="eyebrow">Données et confidentialité</p>
        <ul className="mt-3 space-y-2 text-sm text-bone/75">
          <li>Tes vidéos sont analysées sur ton appareil et ne sont pas envoyées sur nos serveurs.</li>
          <li>Aucune donnée de santé ni vidéo n’est transmise à des plateformes publicitaires.</li>
        </ul>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={exportData}>Exporter mes données (JSON)</Button>
          <Button variant="outline" size="sm" onClick={async () => { await clearVideos(); setMsg("Vidéos supprimées de cet appareil."); }}>Supprimer les vidéos de cet appareil</Button>
          <ButtonLink href="/legal/confidentialite" variant="ghost" size="sm">Politique de confidentialité</ButtonLink>
        </div>
        {msg && <p role="status" className="mt-3 text-sm text-volt">{msg}</p>}
      </GlowCard>
      <section className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={async () => { await repo.signOut(); router.push("/"); router.refresh(); }}>Se déconnecter</Button>
      </section>
    </div>
  );
}

