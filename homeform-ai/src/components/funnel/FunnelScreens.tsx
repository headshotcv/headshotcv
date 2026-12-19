"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CATALOG, CATEGORIES, getExercise, isAvailable, normalizeEquipment, easierAlternative, type CatalogExercise } from "@/lib/catalog";
import { GOALS, PROGRAM_TYPES, type Profile, type Program } from "@/lib/program/generate";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { PoseVideo } from "@/components/media/PoseVideo";
import type { PoseTrack } from "@/components/media/usePoseTrack";
import { AiBadge } from "@/components/library/bits";
import { fmtTarget } from "@/components/program/ProgramTimeline";
import { Button } from "@/components/ui/Button";
import { track } from "@/lib/analytics";
import { PlannedProgress, WeekCalendar } from "./visuals";
import type { FunnelAnswers, InfoKey } from "./questions";
import { cn } from "@/lib/cn";

const mainItems = (p: Program) => p.weeks[0].sessions[0].items.filter((i) => (i.phase ?? "main") === "main" && i.target > 0);

/** Planned targets of one exercise over the 4 weeks of the generated programme. */
export function plannedSeries(p: Program) {
  const first = mainItems(p)[0];
  if (!first) return null;
  const pts = p.weeks.map((w) => w.sessions.flatMap((s) => s.items).find((i) => i.exerciseId === first.exerciseId && i.target > 0)?.target ?? 0).filter(Boolean);
  return { ex: getExercise(first.exerciseId)!, pts, unit: first.unit === "reps" ? "rép." : "s" };
}

/* ------------------------------------------------------------ interstitials */

export function FunnelInfo({ k, profile, program, a }: { k: InfoKey; profile: Profile; program: Program; a: FunnelAnswers }) {
  const owned = normalizeEquipment(profile.equipment);
  const doable = useMemo(() => CATALOG.filter((e) => isAvailable(e, owned)), [owned]);
  if (k === "info-equipment") {
    const picks = mainItems(program).slice(0, 3).map((i) => getExercise(i.exerciseId)!);
    return (
      <div>
        <p className="eyebrow !text-volt">Ton matériel, tes exercices</p>
        <h2 className="display mt-3 text-5xl sm:text-6xl"><span className="text-volt">{doable.length}</span> exercices faisables chez toi</h2>
        <p className="mt-4 max-w-xl text-bone/75">Calculé avec le matériel que tu as indiqué. Aucun exercice ne te sera proposé sans le matériel nécessaire, et chacun a une alternative plus facile.</p>
        <div className="mt-8 grid grid-cols-3 gap-2">
          {picks.map((e, i) => (
            <motion.div key={e.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.12 }} className="overflow-hidden rounded-2xl border border-line bg-ink-2">
              <ExerciseDemo demo={e.demo} className="aspect-square" label={e.name} />
              <p className="p-2 text-xs font-semibold leading-tight sm:text-sm">{e.name}</p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }
  if (k === "info-progress") {
    const s = plannedSeries(program);
    return (
      <div>
        <p className="eyebrow !text-volt">Progression</p>
        <h2 className="display mt-3 text-5xl sm:text-6xl">Un cap chaque semaine</h2>
        <p className="mt-4 max-w-xl text-bone/75">Objectif « {GOALS[profile.goal].title.toLowerCase()} » : les objectifs augmentent progressivement, puis s’ajustent à ce que tu réalises vraiment en séance.</p>
        {s && <div className="mt-8 rounded-[24px] border border-line bg-ink-2 p-5"><PlannedProgress points={s.pts} unit={s.unit} label={s.ex.name} /></div>}
      </div>
    );
  }
  const labels = program.weeks[0].sessions.map((x) => x.focus.split(" · ")[0]);
  return (
    <div>
      <p className="eyebrow !text-volt">Récupération</p>
      <h2 className="display mt-3 text-5xl sm:text-6xl">Le repos fait partie du plan</h2>
      <p className="mt-4 max-w-xl text-bone/75">
        {profile.days} séances par semaine, espacées pour laisser tes muscles récupérer.
        {a.sleep !== undefined && a.sleep < 7 ? " Avec moins de 7 h de sommeil, ces jours de repos comptent encore plus." : ""}
        {a.recovery === "heavy" ? " Tu récupères lentement : la première semaine démarre volontairement en douceur." : ""}
      </p>
      <div className="mt-8"><WeekCalendar days={profile.days} labels={labels} /></div>
    </div>
  );
}

/* ------------------------------------------------------------ demo */

function RestTimer({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const id = setTimeout(() => setLeft((l) => (l === null ? null : l - 1)), 1000);
    return () => clearTimeout(id);
  }, [left]);
  const frac = left === null ? 1 : left / seconds;
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line p-4">
      <svg viewBox="0 0 60 60" className="h-14 w-14 shrink-0" aria-hidden>
        <circle cx="30" cy="30" r="25" fill="none" stroke="var(--color-line)" strokeWidth="5" />
        <circle cx="30" cy="30" r="25" fill="none" stroke="var(--color-volt)" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${157 * frac} 157`} transform="rotate(-90 30 30)" style={{ transition: "stroke-dasharray 1s linear" }} />
      </svg>
      <div className="flex-1">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Récupération</p>
        <p className="display text-3xl tabular text-volt" aria-live="polite">{left === null ? seconds : left} s</p>
      </div>
      <button type="button" onClick={() => { setLeft(left === null || left <= 0 ? seconds : null); track("demo_interaction", { action: "rest_timer" }); }} className="focus-ring rounded-full border border-line px-4 py-2 text-sm hover:border-volt">{left !== null && left > 0 ? "Réinitialiser" : "Lancer"}</button>
    </div>
  );
}

/** Short interactive tour built with the real components of the app. */
export function FunnelDemo({ profile, program, onDone }: { profile: Profile; program: Program; onDone: () => void }) {
  const [tab, setTab] = useState(0);
  const [skeleton, setSkeleton] = useState(true);
  const [angle, setAngle] = useState(true);
  const [reps, setReps] = useState(0);
  const [obs, setObs] = useState<PoseTrack["result"] | null>(null);
  const items = mainItems(program);
  const [sel, setSel] = useState(0);
  const [alt, setAlt] = useState(false);
  const cur = items[sel] ? getExercise(items[sel].exerciseId)! : null;
  const constraints = { equipment: normalizeEquipment(profile.equipment), jumps: profile.jumps, limitations: profile.limitations };
  const easier = cur ? easierAlternative(cur, constraints) : undefined;
  const shown: CatalogExercise | null = alt && easier ? easier : cur;
  const series = plannedSeries(program);
  const lastT = useRef(0);
  const tabs = ["Analyse vidéo", "Ta séance", "Ton suivi"];
  const go = (i: number) => { setTab(i); track("demo_interaction", { action: `tab_${i}` }); };

  return (
    <div>
      <p className="eyebrow !text-volt">Démonstration</p>
      <h2 className="display mt-2 text-5xl sm:text-6xl">HomeForm AI en 30 secondes</h2>
      <div className="mt-6 grid grid-cols-3 gap-1 rounded-full border border-line p-1 text-sm" role="tablist">
        {tabs.map((t, i) => <button key={t} role="tab" aria-selected={tab === i} onClick={() => go(i)} className={cn("focus-ring rounded-full px-2 py-2", tab === i ? "bg-volt font-semibold text-ink" : "text-bone/70")}>{t}</button>)}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="mt-6">
          {tab === 0 && (
            <div>
              <div className="relative overflow-hidden rounded-[24px] border border-line">
                <PoseVideo clip="loftSquats" overlay={skeleton} showAngle={angle} className="aspect-video" objectPosition="50% 40%"
                  onFrame={(t, tr) => {
                    if (!tr) return;
                    if (!obs) setObs(tr.result);
                    if (t < lastT.current) setReps(0);
                    lastT.current = t;
                    const n = tr.result.reps.filter((r) => r.end <= t).length;
                    setReps((x) => (x !== n ? n : x));
                  }} />
                <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-bone">Vidéo de démonstration</span>
                <div className="absolute right-3 top-3 rounded-2xl border border-white/10 bg-black/60 px-4 py-2 text-right backdrop-blur">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-bone/70">Répétitions</p>
                  <p className="display text-4xl tabular text-volt">{reps}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" aria-pressed={skeleton} onClick={() => { setSkeleton(!skeleton); track("demo_interaction", { action: "skeleton" }); }} className={cn("focus-ring rounded-full border px-4 py-2 text-sm", skeleton ? "border-volt text-volt" : "border-line text-bone/70")}>Squelette {skeleton ? "activé" : "masqué"}</button>
                <button type="button" aria-pressed={angle} onClick={() => { setAngle(!angle); track("demo_interaction", { action: "angle" }); }} className={cn("focus-ring rounded-full border px-4 py-2 text-sm", angle ? "border-volt text-volt" : "border-line text-bone/70")}>Angle du genou {angle ? "affiché" : "masqué"}</button>
              </div>
              {obs && (
                <div className="mt-4 rounded-2xl border border-line p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Résultat de l’analyse de cette vidéo de démonstration</p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {obs.observations.slice(0, 3).map((o) => <li key={o.title} className="flex gap-2"><span className={o.kind === "improve" ? "text-flare" : "text-volt"}>{o.kind === "improve" ? "●" : "✓"}</span><span><strong>{o.title}</strong> <span className="text-bone/60">· {o.evidence ?? ""}</span></span></li>)}
                  </ul>
                  <p className="mt-2 text-xs text-mute">Ces mesures concernent la personne de la vidéo, pas toi. Ton analyse se fera sur ta propre vidéo.</p>
                </div>
              )}
            </div>
          )}

          {tab === 1 && cur && shown && (
            <div>
              <p className="text-sm text-bone/70">Ta séance A · {program.weeks[0].sessions[0].focus} · ~{program.weeks[0].sessions[0].estMinutes} min</p>
              <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
                {items.map((it, i) => <button key={i} type="button" onClick={() => { setSel(i); setAlt(false); track("demo_interaction", { action: "exercise" }); }} className={cn("focus-ring shrink-0 rounded-full border px-4 py-2 text-sm", sel === i ? "border-volt bg-volt/10" : "border-line text-bone/70")}>{getExercise(it.exerciseId)!.name}</button>)}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1.1fr_1fr]">
                <div className="relative overflow-hidden rounded-[24px] border border-line">
                  <ExerciseDemo demo={shown.demo} className="aspect-[4/3]" label={shown.name} />
                  <AiBadge status={shown.ai} short className="absolute left-3 top-3" />
                </div>
                <div className="space-y-3">
                  <h3 className="display text-4xl">{shown.name}</h3>
                  <p className="font-mono text-sm text-volt">{items[sel].sets} séries × {fmtTarget(alt ? { target: shown.base[0], unit: shown.unit } : items[sel])}{items[sel].load && !alt ? ` · ${items[sel].load}` : ""}</p>
                  <p className="text-sm text-bone/75">{shown.cue}</p>
                  <RestTimer seconds={Math.min(items[sel].rest, 90)} />
                  {easier && <button type="button" onClick={() => { setAlt(!alt); track("demo_interaction", { action: "alternative" }); }} className="focus-ring w-full rounded-full border border-line px-4 py-3 text-sm hover:border-volt hover:text-volt">{alt ? `Revenir à : ${cur.name}` : `Trop difficile ? Voir l’alternative : ${easier.name}`}</button>}
                </div>
              </div>
            </div>
          )}

          {tab === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[24px] border border-line bg-ink-2 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Ta semaine</p>
                <div className="mt-3"><WeekCalendar days={profile.days} labels={program.weeks[0].sessions.map((s) => s.focus.split(" · ")[0])} /></div>
              </div>
              <div className="rounded-[24px] border border-line bg-ink-2 p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Tes objectifs sur 4 semaines</p>
                {series && <PlannedProgress points={series.pts} unit={series.unit} label={series.ex.name} />}
                <p className="mt-2 text-sm text-bone/70">Après chaque séance, tes répétitions réelles s’enregistrent et l’objectif suivant s’ajuste.</p>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        {tab < 2 ? <Button size="lg" arrow onClick={() => go(tab + 1)}>Suivant</Button> : <Button size="lg" arrow onClick={onDone}>Voir mon programme personnalisé</Button>}
        {tab < 2 && <Button size="lg" variant="ghost" onClick={onDone}>Passer la démo</Button>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ building (real work) */

/**
 * Shows the real generation steps with the values actually computed for this visitor.
 * The programme is computed synchronously before this screen; each step only reveals its result.
 */
export function FunnelBuilding({ profile, program, onDone }: { profile: Profile; program: Program; onDone: () => void }) {
  const [n, setN] = useState(0);
  const owned = normalizeEquipment(profile.equipment);
  const doable = CATALOG.filter((e) => isAvailable(e, owned)).length;
  const picked = new Set(program.weeks.flatMap((w) => w.sessions.flatMap((s) => s.items.map((i) => i.exerciseId)))).size;
  const sessions = program.weeks.reduce((x, w) => x + w.sessions.length, 0);
  const main = mainItems(program)[0];
  const steps: [string, string, string][] = [
    ["🧠", "Analyse du profil", `${GOALS[profile.goal].title} · niveau ${["", "débutant", "intermédiaire", "avancé"][profile.level]}`],
    ["🎯", "Sélection des exercices", `${picked} exercices retenus parmi ${doable} faisables avec ton matériel`],
    ["📐", "Adaptation au niveau sportif", main ? `${main.sets} séries · ${fmtTarget(main)} · repos ${main.rest} s` : "Volumes ajustés à ton niveau"],
    ["🗓️", "Organisation des séances", `${profile.days} séances par semaine · ~${profile.minutes} min`],
    ["✅", "Finalisation du programme", `${program.weeks.length} semaines · ${sessions} séances planifiées`],
  ];
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (n > steps.length) return;
    const id = setTimeout(() => (n === steps.length ? done.current() : setN((x) => x + 1)), n === steps.length ? 700 : 420);
    return () => clearTimeout(id);
  }, [n, steps.length]);
  const pct = Math.round((Math.min(n, steps.length) / steps.length) * 100);
  return (
    <div className="mx-auto max-w-xl py-6" aria-live="polite">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90" aria-hidden>
            <circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-line)" strokeWidth="8" />
            <motion.circle cx="60" cy="60" r="52" fill="none" stroke="var(--color-volt)" strokeWidth="8" strokeLinecap="round" strokeDasharray={327} animate={{ strokeDashoffset: 327 * (1 - pct / 100) }} transition={{ duration: 0.4 }} />
          </svg>
          <span className="display absolute inset-0 flex items-center justify-center text-5xl tabular">{pct}<span className="text-xl text-bone/50">%</span></span>
        </div>
        <p className="eyebrow mt-6 !text-volt">Génération de ton programme</p>
        <h2 className="display mt-2 text-4xl sm:text-5xl">{n >= steps.length ? "C’est prêt 💪" : "On construit ton plan…"}</h2>
      </div>
      <ol className="mt-8 space-y-2">
        {steps.map(([emo, t, v], i) => (
          <motion.li key={t} initial={{ opacity: 0, y: 10 }} animate={{ opacity: i <= n ? 1 : 0.35, y: 0 }} transition={{ delay: i * 0.05 }}
            className={cn("flex items-center gap-4 rounded-2xl border p-4 transition-colors", i < n ? "border-volt/40 bg-volt/[0.05]" : i === n ? "border-bone/20 bg-ink-2" : "border-line")}>
            <span aria-hidden className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl", i < n ? "bg-volt/15" : "bg-white/[0.04]")}>{i < n ? emo : i === n ? <motion.span className="block h-4 w-4 rounded-full border-2 border-line border-t-volt" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} /> : emo}</span>
            <span className="min-w-0">
              <span className="block font-semibold">{t}</span>
              <AnimatePresence>{i < n && <motion.span initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="block text-sm text-bone/65">{v}</motion.span>}</AnimatePresence>
            </span>
            {i < n && <span className="ml-auto text-volt" aria-label="terminé">✓</span>}
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------ result */

const EXPERIENCE_LABEL = { none: "Débutant complet", lt6m: "Moins de 6 mois de pratique", "6-24m": "6 mois à 2 ans de pratique", gt2y: "Plus de 2 ans de pratique" } as const;
const LEVEL_LABEL = { 1: "Débutant", 2: "Intermédiaire", 3: "Avancé" } as const;

export function FunnelResult({ profile, program, a, onStart, onTryFree, onRestart }: { profile: Profile; program: Program; a: FunnelAnswers; onStart: () => void; onTryFree: () => void; onRestart: () => void }) {
  useEffect(() => { track("result_view", { type: program.type ?? "", days: profile.days, minutes: profile.minutes }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const s1 = program.weeks[0].sessions[0];
  const series = plannedSeries(program);
  const recommended = [...new Set(program.weeks[0].sessions.flatMap((s) => s.items.filter((i) => (i.phase ?? "main") === "main").map((i) => i.exerciseId)))].slice(0, 8).map((id) => getExercise(id)!);
  const avg = Math.round(program.weeks[0].sessions.reduce((x, s) => x + s.estMinutes, 0) / program.weeks[0].sessions.length);
  const techniques = (a.technique ?? []).map((id) => getExercise(id)!).filter(Boolean);
  const features = [
    a.expectations?.includes("video") || techniques.length ? ["Analyse vidéo", techniques.some((t) => t.ai === "available") ? `Disponible dès maintenant pour ${techniques.filter((t) => t.ai === "available").map((t) => t.name.toLowerCase()).join(" et ")}.` : "Squat et pompes analysés aujourd’hui ; d’autres mouvements arrivent."] : null,
    ["Programme adaptatif", "Tes objectifs s’ajustent à tes séances réelles ; une variante plus facile est toujours proposée."],
    a.expectations?.includes("coach") ? ["Coach IA", "Pose tes questions sur ton programme, avec ton accord pour qu’il connaisse tes séances."] : null,
    ["Suivi", "Calendrier, régularité, records et progression par exercice, sur tes vraies données."],
  ].filter(Boolean) as string[][];

  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow !text-volt">Ton programme est prêt</p>
        <h1 className="display mt-3 text-5xl sm:text-7xl">{PROGRAM_TYPES[program.type ?? "fullbody"].title}</h1>
        <p className="mt-3 max-w-2xl text-bone/75">{program.summary}</p>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[24px] border border-line bg-line sm:grid-cols-4">
        {[
          ["Objectif", GOALS[profile.goal].title],
          ["Niveau", `${LEVEL_LABEL[profile.level]}${a.experience ? ` · ${EXPERIENCE_LABEL[a.experience]}` : ""}`],
          ["Séances", `${profile.days} par semaine`],
          ["Durée moyenne", `~${avg} min`],
        ].map(([k, v]) => <div key={k} className="bg-ink p-4 sm:p-5"><dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{k}</dt><dd className="mt-1 font-semibold">{v}</dd></div>)}
      </dl>

      {profile.priorities?.length ? <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Priorités</span>{profile.priorities.map((c) => <span key={c} className="rounded-full bg-volt px-3 py-1 text-sm font-semibold text-ink">{CATEGORIES[c]}</span>)}</div> : null}

      <section>
        <h2 className="eyebrow">Ta semaine</h2>
        <div className="mt-3"><WeekCalendar days={profile.days} labels={program.weeks[0].sessions.map((s) => s.focus.split(" · ")[0])} /></div>
      </section>

      <section className="overflow-hidden rounded-[24px] border border-line bg-ink-2">
        <div className="flex flex-wrap items-end justify-between gap-2 p-5">
          <div><p className="eyebrow !text-volt">Premier entraînement</p><h2 className="display mt-1 text-4xl">{s1.title}</h2></div>
          <p className="font-mono text-xs text-mute">~{s1.estMinutes} min · échauffement inclus</p>
        </div>
        <ul className="grid gap-px border-t border-line bg-line sm:grid-cols-2">
          {s1.items.filter((i) => (i.phase ?? "main") === "main").map((it, i) => { const e = getExercise(it.exerciseId)!; return (
            <li key={i} className="flex items-center gap-4 bg-ink-2 p-4">
              <ExerciseDemo demo={e.demo} skeleton={false} className="h-16 w-20 shrink-0 rounded-xl" label={e.name} />
              <div className="min-w-0"><p className="truncate font-semibold">{e.name}</p><p className="font-mono text-xs text-mute">{it.sets} × {fmtTarget(it)} · repos {it.rest} s{it.load ? ` · ${it.load}` : ""}</p></div>
            </li>
          ); })}
        </ul>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {series && <section className="rounded-[24px] border border-line p-5"><h2 className="eyebrow">Progression prévue</h2><div className="mt-3"><PlannedProgress points={series.pts} unit={series.unit} label={series.ex.name} /></div></section>}
        <section className="rounded-[24px] border border-line p-5">
          <h2 className="eyebrow">Exercices recommandés</h2>
          <div className="mt-3 flex flex-wrap gap-2">{recommended.map((e) => <span key={e.id} className="rounded-full border border-line px-3 py-1.5 text-sm">{e.name}</span>)}</div>
          {techniques.length > 0 && <><h3 className="mt-5 eyebrow">Technique à travailler</h3><div className="mt-2 flex flex-wrap gap-2">{techniques.map((t) => <span key={t.id} className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm">{t.name}<AiBadge status={t.ai} short /></span>)}</div></>}
        </section>
      </div>

      <section>
        <h2 className="eyebrow">Ce que HomeForm AI fera pour toi</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">{features.map(([t, d]) => <div key={t} className="rounded-2xl border border-line p-4"><p className="font-semibold text-volt">{t}</p><p className="mt-1 text-sm text-bone/75">{d}</p></div>)}</div>
      </section>

      <section className="rounded-[28px] border border-volt/40 bg-gradient-to-br from-volt/[0.08] to-transparent p-6 sm:p-8">
        <h2 className="display text-4xl sm:text-5xl">Prêt à commencer ?</h2>
        <p className="mt-3 max-w-2xl text-bone/80">Crée ton compte : ton programme et toutes tes réponses y sont enregistrés automatiquement. Tu découvriras ensuite ton espace et les offres d’abonnement ; le prix et les conditions sont toujours affichés avant tout paiement.</p>
        <Button size="lg" arrow className="mt-6 w-full sm:w-auto" onClick={onStart}>Commencer mon programme personnalisé</Button>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <button type="button" onClick={onTryFree} className="focus-ring text-bone/70 underline hover:text-bone">Essayer d’abord l’analyse gratuite d’une vidéo</button>
          <button type="button" onClick={onRestart} className="focus-ring text-mute underline hover:text-bone">Refaire le questionnaire</button>
        </div>
      </section>
    </div>
  );
}
