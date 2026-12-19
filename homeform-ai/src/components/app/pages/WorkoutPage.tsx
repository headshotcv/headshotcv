"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useAccount } from "@/lib/store/AccountProvider";
import { byId } from "@/lib/program/exercises";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { PoseVideo } from "@/components/media/PoseVideo";
import type { ClipKey } from "@/components/media/clips";
import { Button } from "@/components/ui/Button";
import { Paywall } from "../Paywall";
import { fmtTarget } from "@/components/program/ProgramTimeline";
import { newId } from "@/lib/store/id";
import type { SetLog } from "@/lib/store/types";
import { adaptTarget } from "@/lib/program/adapt";
import { easierAlternative, normalizeEquipment } from "@/lib/catalog";
import { badges, XP } from "@/lib/gamification";
import { CoachBubble, VoiceToggle } from "@/components/coach/CoachVoice";
import { COACH, speak, stopVoice } from "@/lib/voice";
import { Emo, Ring } from "@/components/ui/fx";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";

export function WorkoutPage({ slug }: { slug: string }) {
  return <Paywall feature="Séance guidée"><Player slug={slug} /></Paywall>;
}

/** Real demonstration footage for the families that have one (stock clips, see clips.ts). */
const REAL_CLIP: Record<string, ClipKey> = { squat: "loftSquats", pushup: "livingPushups", lunge: "livingLunges" };

const PHASE_LABEL = { warmup: "Échauffement", main: "Exercice principal", cooldown: "Retour au calme" } as const;

function Player({ slug }: { slug: string }) {
  const { data, user, repo, refresh, base } = useAccount();
  const router = useRouter();
  const [wStr, ...rest] = slug.split("-");
  const sid = rest.join("-");
  const session = data.program?.weeks[Number(wStr)]?.sessions.find((s) => s.id === sid);
  const [stage, setStage] = useState<"intro" | "work" | "rest" | "done">("intro");
  const [started, setStarted] = useState<number | null>(null);
  const [pausedMs, setPausedMs] = useState(0);
  const pauseAt = useRef<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [ex, setEx] = useState(0);
  const [set, setSet] = useState(0);
  // targets adapted to the user's real logged performances
  const [adapted] = useState(() => session?.items.map((it) => (it.phase && it.phase !== "main" ? null : adaptTarget(it, data.logs))) ?? []);
  const [swaps, setSwaps] = useState<Record<number, string>>({});
  const [skipped, setSkipped] = useState<Record<number, boolean>>({});
  const [setsCount, setSetsCount] = useState<number[]>(() => session?.items.map((it) => it.sets) ?? []);
  const [logs, setLogs] = useState<SetLog[][]>(() => session?.items.map((it, i) => { const t = adapted[i]?.target ?? it.target; return Array.from({ length: it.sets }, () => ({ target: t, done: t })); }) ?? []);
  const [restLeft, setRestLeft] = useState(0);
  const [restTotal, setRestTotal] = useState(1);
  const [hold, setHold] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [realVideo, setRealVideo] = useState(false);
  const [coachMsg, setCoachMsg] = useState(COACH.ready);
  const [badgesBefore] = useState(() => badges(data).filter((b) => b.earned).map((b) => b.id));

  // rest countdown (frozen while paused)
  useEffect(() => {
    if (stage !== "rest" || paused) return;
    if (restLeft <= 0) { setStage("work"); setCoachMsg(COACH.restEnd); return; }
    const id = setTimeout(() => setRestLeft((r) => r - 1), 1000);
    if (restLeft === 4) speak("Trois, deux, un.");
    return () => clearTimeout(id);
  }, [stage, restLeft, paused]);
  // hold stopwatch for timed exercises
  useEffect(() => {
    if (hold === null || paused) return;
    const id = setTimeout(() => setHold((h) => (h === null ? null : h + 1)), 1000);
    return () => clearTimeout(id);
  }, [hold, paused]);
  useEffect(() => () => stopVoice(), []);

  const total = useMemo(() => setsCount.reduce((s, n, i) => s + (skipped[i] ? 0 : n), 0), [setsCount, skipped]);
  if (!session) return <div className="py-20 text-center"><p>Séance introuvable.</p><Button className="mt-4" onClick={() => router.push(`${base}/programme`)}>Mon programme</Button></div>;

  const planned = session.items[ex];
  const phase = planned.phase ?? "main";
  const curId = swaps[ex] ?? planned.exerciseId;
  const exo = byId(curId)!;
  const unit = swaps[ex] ? exo.unit : planned.unit;
  const it = { ...planned, exerciseId: curId, unit, target: logs[ex][set]?.target ?? planned.target };
  const ad = adapted[ex];
  const constraints = { equipment: normalizeEquipment(data.profile?.equipment ?? ["none"]), jumps: data.profile?.jumps, limitations: data.profile?.limitations };
  const easier = phase === "main" ? easierAlternative(exo, constraints) : undefined;
  const nSets = setsCount[ex];
  const doneSets = session.items.slice(0, ex).reduce((s, _, i) => s + (skipped[i] ? 0 : setsCount[i]), 0) + (stage === "done" ? 0 : set);
  const value = logs[ex][set]?.done ?? 0;
  const setValue = (v: number) => setLogs((L) => L.map((row, i) => (i !== ex ? row : row.map((c, k) => (k === set ? { ...c, done: Math.max(0, v) } : c)))));
  const clip = REAL_CLIP[exo.family];
  const nextIdx = (() => { for (let i = ex + 1; i < session.items.length; i++) if (!skipped[i]) return i; return -1; })();
  const upcoming = set + 1 < nSets ? { name: exo.name, label: `Série ${set + 2}/${nSets}` } : nextIdx >= 0 ? { name: byId(swaps[nextIdx] ?? session.items[nextIdx].exerciseId)?.name ?? "", label: PHASE_LABEL[session.items[nextIdx].phase ?? "main"] } : null;

  function begin() {
    setStarted(Date.now());
    setStage("work");
    const first = session!.items[0];
    setCoachMsg(first.phase === "warmup" ? COACH.warmup : COACH.start(byId(first.exerciseId)?.name ?? ""));
    track("workout_start", { phase: first.phase ?? "main", items: session!.items.length });
  }
  function togglePause() {
    if (!paused) { pauseAt.current = Date.now(); setPaused(true); setCoachMsg(COACH.paused); stopVoice(); speak(COACH.paused); }
    else { setPausedMs((m) => m + (Date.now() - (pauseAt.current ?? Date.now()))); pauseAt.current = null; setPaused(false); }
  }
  function goRest(seconds: number, msg: string) {
    setRestTotal(Math.max(1, seconds)); setRestLeft(seconds); setStage(seconds > 0 ? "rest" : "work"); setCoachMsg(msg);
  }
  function moveTo(i: number) {
    if (i < 0) { finish(); return; }
    const firstMain = ex === session!.items.findIndex((x) => (x.phase ?? "main") === "main");
    setEx(i); setSet(0); setRealVideo(false);
    const name = byId(swaps[i] ?? session!.items[i].exerciseId)?.name ?? "";
    goRest(it.rest, firstMain ? `${COACH.firstDone} ${COACH.next(name)}` : `${COACH.rest} ${COACH.next(name)}`);
  }
  function validate() {
    setHold(null);
    if (set + 1 < nSets) { setSet(set + 1); goRest(it.rest, `${COACH.rest} ${COACH.set(set + 2, nSets)}`); return; }
    moveTo(nextIdx);
  }
  function skipExercise() {
    setSkipped((s) => ({ ...s, [ex]: true }));
    setLogs((L) => L.map((row, i) => (i !== ex ? row : row.map((c, k) => (k >= set ? { ...c, done: 0 } : c)))));
    setPaused(false);
    track("workout_adapt", { action: "skip" });
    if (nextIdx < 0) { finish(); return; }
    setEx(nextIdx); setSet(0); setStage("work"); setCoachMsg(COACH.next(byId(swaps[nextIdx] ?? session!.items[nextIdx].exerciseId)?.name ?? ""));
  }
  function dropSet() {
    if (nSets - 1 <= set) return;
    setSetsCount((S) => S.map((n, i) => (i === ex ? n - 1 : n)));
    setLogs((L) => L.map((row, i) => (i === ex ? row.slice(0, -1) : row)));
    setPaused(false);
    track("workout_adapt", { action: "drop_set" });
  }
  function swapEasier() {
    if (!easier) return;
    setSwaps((s) => ({ ...s, [ex]: easier.id }));
    if (easier.unit !== it.unit) setLogs((L) => L.map((row, i) => (i !== ex ? row : row.map((c, k) => (k >= set ? { target: easier.base[0], done: easier.base[0] } : c)))));
    setPaused(false);
    setCoachMsg(`On passe à ${easier.name}. Concentre-toi sur la qualité du mouvement.`);
    track("workout_adapt", { action: "easier" });
  }
  function finish() { setStage("done"); setCoachMsg(COACH.done); track("workout_complete", {}); }

  const elapsedMin = started ? Math.max(1, Math.round((Date.now() - started - pausedMs) / 60000)) : 0;
  async function save() {
    setSaving(true);
    await repo.addLog(user!, { id: newId(), sessionId: session!.id, week: Number(wStr) + 1, title: session!.title, durationMin: elapsedMin, createdAt: new Date().toISOString(), items: session!.items.map((x, i) => ({ exerciseId: swaps[i] ?? x.exerciseId, unit: swaps[i] ? byId(swaps[i])!.unit : x.unit, sets: logs[i] })) });
    await refresh();
    router.push(`${base}/progression?saved=1`);
  }

  /* ------------------------------------------------------------ intro */
  if (stage === "intro") {
    const groups = (["warmup", "main", "cooldown"] as const).map((p) => [p, session.items.filter((x) => (x.phase ?? "main") === p)] as const).filter(([, l]) => l.length);
    return (
      <div className="mx-auto max-w-3xl">
        <button onClick={() => router.push(`${base}/entrainement`)} className="focus-ring font-mono text-xs uppercase tracking-[0.14em] text-bone/70 hover:text-bone">← Retour</button>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-4">
          <p className="eyebrow !text-volt">Séance guidée · ~{session.estMinutes} min</p>
          <h1 className="display mt-2 text-6xl sm:text-7xl">{session.title}</h1>
          <p className="mt-2 text-bone/70">{session.focus}</p>
        </motion.div>
        <ol className="mt-8 space-y-3">
          {groups.map(([p, list], gi) => (
            <motion.li key={p} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + gi * 0.08 }} className="rounded-[22px] border border-line bg-ink-2 p-4">
              <p className="flex items-center gap-2 font-semibold"><Emo>{p === "warmup" ? "🔥" : p === "main" ? "💪" : "🧘"}</Emo>{PHASE_LABEL[p]}<span className="ml-auto font-mono text-xs text-mute">{list.length} exercice{list.length > 1 ? "s" : ""}</span></p>
              <p className="mt-1 text-sm text-bone/65">{list.map((x) => byId(x.exerciseId)?.name).join(" · ")}</p>
            </motion.li>
          ))}
        </ol>
        <div className="mt-8"><CoachBubble text={COACH.ready} /></div>
        <div className="mt-6 flex flex-wrap items-center gap-3"><Button size="lg" arrow onClick={begin}>Commencer</Button><VoiceToggle /></div>
        <p className="mt-3 text-xs text-mute">Tu peux mettre en pause, passer un exercice ou choisir une version plus facile à tout moment.</p>
      </div>
    );
  }

  /* ------------------------------------------------------------ summary */
  if (stage === "done") {
    const sets = logs.reduce((s, r) => s + r.filter((x) => x.done > 0).length, 0);
    const reps = logs.reduce((s, r, i) => s + ((swaps[i] ? byId(swaps[i])!.unit : session.items[i].unit) === "reps" ? r.reduce((a, x) => a + x.done, 0) : 0), 0);
    const xp = XP.session + sets * XP.set;
    const after = badges({ ...data, logs: [{ id: "tmp", sessionId: session.id, week: 1, title: session.title, durationMin: elapsedMin, createdAt: new Date().toISOString(), items: session.items.map((x, i) => ({ exerciseId: swaps[i] ?? x.exerciseId, unit: swaps[i] ? byId(swaps[i])!.unit : x.unit, sets: logs[i] })) }, ...data.logs] });
    const fresh = after.filter((b) => b.earned && !badgesBefore.includes(b.id));
    return (
      <div className="mx-auto max-w-2xl py-6 text-center">
        <motion.p initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 12 }} className="text-6xl" aria-hidden>🏆</motion.p>
        <p className="eyebrow mt-4 !text-volt">Séance terminée</p>
        <h1 className="display mt-2 text-6xl sm:text-7xl">Bien joué{user?.firstName ? `, ${user.firstName}` : ""}.</h1>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[["⏱️", `${elapsedMin}`, "minutes"], ["🔁", `${sets}`, "séries"], ["💪", `${reps}`, "répétitions"], ["⚡", `+${xp}`, "XP"]].map(([e, v, l], i) => (
            <motion.div key={l} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.08 }} className="rounded-2xl border border-line bg-ink-2 p-4"><Emo>{e}</Emo><p className="display mt-1 text-4xl tabular text-volt">{v}</p><p className="text-xs text-mute">{l}</p></motion.div>
          ))}
        </div>
        {fresh.length > 0 && (
          <div className="mt-6 rounded-2xl border border-volt/40 bg-volt/[0.06] p-4">
            <p className="font-semibold">Nouvelle{fresh.length > 1 ? "s" : ""} récompense{fresh.length > 1 ? "s" : ""} débloquée{fresh.length > 1 ? "s" : ""}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-3">{fresh.map((b) => <motion.span key={b.id} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} className="rounded-full bg-ink px-4 py-2 text-sm"><span aria-hidden>{b.emoji} </span>{b.title}</motion.span>)}</div>
          </div>
        )}
        <ul className="mt-6 divide-y divide-line rounded-2xl border border-line text-left">
          {session.items.map((x, i) => (
            <li key={i} className={cn("flex justify-between gap-3 px-4 py-3 text-sm", skipped[i] && "opacity-50")}><span>{byId(swaps[i] ?? x.exerciseId)?.name}{skipped[i] ? " · passé" : ""}</span><span className="shrink-0 font-mono text-bone/70">{logs[i].map((s) => s.done).join(" · ")} {(swaps[i] ? byId(swaps[i])!.unit : x.unit) === "reps" ? "rép." : "s"}</span></li>
          ))}
        </ul>
        <div className="mt-6 text-left"><CoachBubble text={COACH.done} /></div>
        <Button size="lg" className="mt-8 w-full" onClick={save} disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer la séance"}</Button>
        <Button variant="ghost" className="mt-2 w-full" onClick={() => router.push(base)}>Quitter sans enregistrer</Button>
      </div>
    );
  }

  /* ------------------------------------------------------------ work / rest */
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <button onClick={() => { if (confirm("Quitter la séance ? Ta progression ne sera pas enregistrée.")) router.push(base); }} className="focus-ring font-mono text-xs uppercase tracking-[0.14em] text-bone/70">✕ Quitter</button>
        <div className="flex items-center gap-2">
          <VoiceToggle compact />
          <button onClick={togglePause} className="focus-ring inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-4 text-sm hover:border-bone/40" aria-pressed={paused}>{paused ? "▶ Reprendre" : "❚❚ Pause"}</button>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-3"><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-volt" animate={{ width: `${(doneSets / Math.max(1, total)) * 100}%` }} /></div><p className="font-mono text-xs text-mute tabular">{doneSets}/{total} séries</p></div>

      <AnimatePresence mode="wait">
        {stage === "rest" ? (
          <motion.div key="rest" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="py-10 text-center" aria-live="polite">
            <p className="eyebrow">Récupération</p>
            <div className="mt-6 flex justify-center">
              <Ring value={restLeft / restTotal} size={240} stroke={14} label={`${restLeft} secondes de repos`}><span className="display text-[96px] leading-none tabular text-volt">{restLeft}</span><span className="text-sm text-mute">secondes</span></Ring>
            </div>
            <div className="mx-auto mt-6 max-w-md text-left"><CoachBubble text={coachMsg} /></div>
            {upcoming && <p className="mt-6 text-bone/70">Ensuite : <strong className="text-bone">{upcoming.name}</strong> · {upcoming.label}</p>}
            <div className="mt-8 flex justify-center gap-3">
              <Button variant="outline" onClick={() => { setRestLeft((r) => r + 15); setRestTotal((t) => t + 15); }}>+15 s</Button>
              <Button onClick={() => { setRestLeft(0); }}>Passer le repos</Button>
            </div>
          </motion.div>
        ) : (
          <motion.div key={`work-${ex}-${set}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }} className="mt-6">
            <div className="relative overflow-hidden rounded-[24px] border border-line">
              {realVideo && clip ? <PoseVideo clip={clip} className="aspect-video" /> : <ExerciseDemo demo={exo.demo} className="aspect-video" label={exo.name} />}
              <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-volt backdrop-blur">{realVideo ? "Vidéo de démonstration" : "Démonstration animée"}</span>
              {clip && <button type="button" onClick={() => setRealVideo(!realVideo)} className="focus-ring absolute right-3 top-3 rounded-full bg-ink/80 px-3 py-1.5 text-xs backdrop-blur hover:text-volt">{realVideo ? "Voir l’animation" : "▶ Vidéo réelle"}</button>}
            </div>
            <div className="mt-5"><CoachBubble text={coachMsg} /></div>
            <p className="mt-6 eyebrow">{PHASE_LABEL[phase]}</p>
            <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="display text-5xl">{exo.name}</h1>
              <p className="font-mono text-sm text-volt">Série {set + 1}/{nSets} · objectif {fmtTarget({ target: it.target, unit })}{exo.perSide && unit === "reps" ? " par côté" : ""}</p>
            </div>
            {it.load && <p className="mt-1 font-mono text-sm text-bone/80">Charge suggérée : {it.load}</p>}
            <p className="mt-2 text-bone/70">{exo.cue}</p>
            {ad && ad.change !== "same" && !swaps[ex] && <p className="mt-2 rounded-xl border border-line px-3 py-2 text-sm text-bone/75">{ad.change === "up" ? "↑ " : "↓ "}{ad.reason}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {easier && !swaps[ex] && <button onClick={swapEasier} className="focus-ring rounded-full border border-line px-4 py-2 text-sm hover:border-volt hover:text-volt">Trop difficile ? Passer à : {easier.name}</button>}
              <Link href={`${base}/exercices/${exo.id}`} target="_blank" className="focus-ring rounded-full border border-line px-4 py-2 text-sm text-bone/70 hover:text-bone">Fiche de l’exercice</Link>
            </div>
            <details className="mt-3 text-sm text-bone/75"><summary className="cursor-pointer text-bone">Instructions</summary><ul className="mt-2 list-disc space-y-1 pl-5">{exo.instructions.map((s) => <li key={s}>{s}</li>)}</ul></details>

            {unit === "seconds" && (
              <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-line p-5">
                <Ring value={hold === null ? 0 : Math.min(1, hold / Math.max(1, it.target))} size={110} label="Chronomètre"><span className="display text-4xl tabular text-volt">{hold ?? 0}</span><span className="text-[10px] text-mute">/ {it.target} s</span></Ring>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setHold(hold === null ? 0 : null)}>{hold === null ? "Démarrer le chrono" : "Arrêter"}</Button>
                  {hold !== null && <Button variant="ghost" size="sm" onClick={() => { setValue(hold); setHold(null); }}>Utiliser ce temps</Button>}
                </div>
              </div>
            )}
            <div className="mt-6 rounded-2xl border border-line p-5">
              <p className="text-sm text-bone/70">{unit === "reps" ? "Répétitions réalisées" : "Secondes tenues"}</p>
              <div className="mt-3 flex items-center gap-4">
                <button onClick={() => setValue(value - 1)} className="focus-ring h-14 w-14 rounded-full border border-line text-2xl active:scale-95" aria-label="Moins">−</button>
                <input type="number" inputMode="numeric" value={value} onChange={(e) => setValue(Number(e.target.value))} className="w-24 bg-transparent text-center text-5xl font-bold tabular outline-none" aria-label="Valeur réalisée" />
                <button onClick={() => setValue(value + 1)} className="focus-ring h-14 w-14 rounded-full border border-line text-2xl active:scale-95" aria-label="Plus">+</button>
              </div>
            </div>
            <Button size="lg" className="mt-6 w-full" onClick={validate} arrow>{set + 1 < nSets ? "Valider la série" : nextIdx >= 0 ? "Valider · exercice suivant" : "Valider · terminer la séance"}</Button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {paused && (
          <motion.div role="dialog" aria-modal="true" aria-label="Séance en pause" className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} className="w-full max-w-md rounded-[28px] border border-line bg-ink-2 p-6">
              <p className="eyebrow">Pause</p>
              <h2 className="display mt-2 text-5xl">Séance en pause</h2>
              <p className="mt-2 text-sm text-bone/70">Le chrono est arrêté. Adapte la séance si besoin :</p>
              <div className="mt-5 grid gap-2">
                <Button size="lg" arrow onClick={togglePause}>Reprendre</Button>
                {easier && !swaps[ex] && stage === "work" && <Button variant="outline" onClick={swapEasier}>Version plus facile : {easier.name}</Button>}
                {nSets - 1 > set && <Button variant="outline" onClick={dropSet}>Retirer une série ({nSets} → {nSets - 1})</Button>}
                <Button variant="outline" onClick={skipExercise}>Passer cet exercice</Button>
                <Button variant="ghost" onClick={() => { setPaused(false); finish(); }}>Terminer la séance maintenant</Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
