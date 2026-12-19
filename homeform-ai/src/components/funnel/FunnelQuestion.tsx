"use client";
import { motion } from "motion/react";
import { useState } from "react";
import type { Profile } from "@/lib/program/generate";
import { getExercise, ZONES, type Category, type Zone } from "@/lib/catalog";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { AiBadge } from "@/components/library/bits";
import { DUMBBELL_KG } from "@/components/program/quiz";
import { BigSlider, BodyMap, DumbbellViz, SleepViz, Stopwatch } from "./visuals";
import { DIFFICULTIES, EXPECTATIONS, MOTIVATION, SUBTITLES, TECHNIQUE, TITLES, isExperienced, masteredOptions, type FunnelAnswers, type QKey } from "./questions";
import { cn } from "@/lib/cn";

function Card({ on, onClick, children, className, multi }: { on: boolean; onClick: () => void; children: React.ReactNode; className?: string; multi?: boolean }) {
  return (
    <motion.button type="button" role={multi ? "checkbox" : "radio"} aria-checked={on} onClick={onClick} whileTap={{ scale: 0.97 }} layout
      className={cn("focus-ring group relative overflow-hidden rounded-[20px] border text-left transition-colors", on ? "border-volt bg-volt/[0.08] shadow-[0_0_0_1px_var(--color-volt),0_12px_40px_-18px_rgba(212,255,58,0.55)]" : "border-line bg-ink-2 hover:border-bone/30", className)}>
      {children}
      <span className={cn("absolute right-3 top-3 flex h-6 w-6 items-center justify-center border transition-colors", multi ? "rounded-lg" : "rounded-full", on ? "border-volt bg-volt" : "border-bone/30 bg-black/40")}>
        {on && <svg viewBox="0 0 12 12" className="h-3 w-3 text-ink"><path d="M2 6l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>}
      </span>
    </motion.button>
  );
}

function Bars({ n }: { n: number }) {
  return <span className="flex h-8 items-end gap-1" aria-hidden>{[1, 2, 3, 4].map((i) => <motion.span key={i} initial={{ height: 4 }} animate={{ height: i <= n ? 8 + i * 6 : 6 }} transition={{ delay: i * 0.05 }} className={cn("w-2 rounded-sm", i <= n ? "bg-volt" : "bg-line")} />)}</span>;
}

/** decorative emoji for the multi-choice cards (the text carries the meaning) */
const EMO: Record<string, string> = {
  strong: "💪", look: "✨", health: "❤️", sport: "🏆", daily: "🚶", proud: "🔥",
  time: "⏳", what: "🤔", form: "🎯", motivation: "📉", progress: "📊", discomfort: "😣",
  video: "🎥", program: "🧩", tracking: "📈", coach: "🤖", guided: "🧭",
};

const toggle = <T,>(list: T[] | undefined, v: T) => (list?.includes(v) ? list.filter((x) => x !== v) : [...(list ?? []), v]);

/** One new question, with its own visual composition. `pick` = single answer (auto-advance). */
export function FunnelQuestion({ k, base, a, set, pick }: { k: QKey; base: Profile; a: FunnelAnswers; set: (p: Partial<FunnelAnswers>) => void; pick: (p: Partial<FunnelAnswers>) => void }) {
  const [plankMode, setPlankMode] = useState<"test" | "estimate">("estimate");
  return (
    <div>
      <h2 className="text-3xl font-bold tracking-tight [font-stretch:85%] sm:text-4xl">{TITLES[k]}</h2>
      {SUBTITLES[k] && <p className="mt-2 text-sm text-bone/65">{SUBTITLES[k]}</p>}
      <div className="mt-6">
        {k === "experience" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {([["none", "Jamais", "Je découvre", 1], ["lt6m", "Moins de 6 mois", "Je pose les bases", 2], ["6-24m", "6 mois à 2 ans", "Je connais les mouvements", 3], ["gt2y", "Plus de 2 ans", "Je cherche à progresser", 4]] as const).map(([v, l, s, n]) => (
              <Card key={v} on={a.experience === v} onClick={() => pick({ experience: v })} className="flex items-center gap-4 p-5 pr-12">
                <Bars n={n} /><span><span className="block font-semibold">{l}</span><span className="text-sm text-bone/60">{s}</span></span>
              </Card>
            ))}
          </div>
        )}

        {k === "mastered" && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {masteredOptions(base.equipment).map((e) => (
              <Card key={e.id} multi on={a.mastered?.includes(e.id) ?? false} onClick={() => set({ mastered: toggle(a.mastered, e.id).filter((x) => x !== "none") })}>
                <ExerciseDemo demo={e.demo} skeleton={false} className="aspect-[4/3]" label={e.name} />
                <span className="block p-3 text-sm font-semibold leading-tight">{e.name}</span>
              </Card>
            ))}
            <Card multi on={a.mastered?.includes("none") ?? false} onClick={() => set({ mastered: ["none"] })} className="flex items-center justify-center p-4 text-center text-sm">Aucun pour l’instant</Card>
          </div>
        )}

        {k === "pushups" && (isExperienced(base, a) ? (
          <div className="grid items-center gap-6 sm:grid-cols-[1fr_1.2fr]">
            <ExerciseDemo demo="pushup" highlight="elbow" className="aspect-[4/3] rounded-[20px] border border-line" label="Pompes" />
            <div>
              <p className="text-sm text-bone/70">Pompes complètes et propres, d’affilée :</p>
              <BigSlider value={a.pushupMax ?? 10} min={0} max={60} unit="rép." onChange={(v) => set({ pushupMax: v, pushupLevel: v === 0 ? "none" : v <= 5 ? "few" : "more" })} marks={[[0, "0"], [30, "30"], [60, "60+"]]} />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {([["none", "Pas encore", "incline-pushup"], ["knees", "Sur les genoux", "knee-pushup"], ["few", "1 à 5 pompes", "pushup"], ["more", "Plus de 5", "pushup"]] as const).map(([v, l, demo]) => (
              <Card key={v} on={a.pushupLevel === v} onClick={() => pick({ pushupLevel: v })}>
                <ExerciseDemo demo={demo} skeleton={false} className="aspect-[4/3]" label={l} />
                <span className="block p-3 font-semibold">{l}</span>
              </Card>
            ))}
          </div>
        ))}

        {k === "loads" && (
          <div>
            <DumbbellViz kg={Math.max(0, ...(a.dumbbellKg ?? [0]))} />
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {DUMBBELL_KG.map((kg) => { const on = a.dumbbellKg?.includes(kg) ?? false; return (
                <motion.button key={kg} type="button" whileTap={{ scale: 0.92 }} aria-pressed={on} onClick={() => set({ dumbbellKg: toggle(a.dumbbellKg, kg).sort((x, y) => x - y) })}
                  className={cn("focus-ring min-h-11 min-w-16 rounded-full border px-3 font-mono text-sm tabular", on ? "border-volt bg-volt text-ink" : "border-line text-bone/75")}>{String(kg).replace(".", ",")} kg</motion.button>
              ); })}
            </div>
          </div>
        )}

        {k === "priorities" && (
          <div className="grid items-start gap-6 sm:grid-cols-[1fr_1fr]">
            <BodyMap value={a.priorities ?? []} onToggle={(c: Category) => set({ priorities: toggle(a.priorities, c) })} />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Sélection</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(a.priorities?.length ? a.priorities : []).map((c) => <span key={c} className="rounded-full bg-volt px-3 py-1 text-sm font-semibold text-ink">{({ jambes: "Jambes", fessiers: "Fessiers et ischios", mollets: "Mollets", pectoraux: "Pectoraux", dos: "Dos", epaules: "Épaules", biceps: "Biceps et avant-bras", triceps: "Triceps", abdos: "Abdos", cardio: "Cardio", mobilite: "Mobilité" } as Record<Category, string>)[c]}</span>)}
                {!a.priorities?.length && <span className="text-sm text-bone/60">Tout le corps, de façon équilibrée.</span>}
              </div>
            </div>
          </div>
        )}

        {k === "plank" && (
          <div className="grid items-center gap-6 sm:grid-cols-2">
            <ExerciseDemo demo="plank" className="aspect-[4/3] rounded-[20px] border border-line" label="Planche" />
            <div>
              <div className="mb-4 inline-flex rounded-full border border-line p-1 text-sm">
                {([["estimate", "Estimer"], ["test", "Faire le test"]] as const).map(([m, l]) => <button key={m} type="button" onClick={() => setPlankMode(m)} aria-pressed={plankMode === m} className={cn("focus-ring rounded-full px-4 py-1.5", plankMode === m ? "bg-volt text-ink" : "text-bone/70")}>{l}</button>)}
              </div>
              {plankMode === "test" ? <Stopwatch onStop={(s) => set({ plankSec: s })} /> : (
                <div className="grid grid-cols-2 gap-2">
                  {([[15, "Moins de 20 s"], [30, "20 à 45 s"], [60, "45 s à 1 min 30"], [100, "Plus de 1 min 30"]] as const).map(([v, l]) => <Card key={v} on={a.plankSec === v} onClick={() => set({ plankSec: v })} className="p-4 pr-10 text-sm font-semibold">{l}</Card>)}
                </div>
              )}
              {a.plankSec !== undefined && <p className="mt-3 text-sm text-volt">Noté : {a.plankSec} s</p>}
            </div>
          </div>
        )}

        {k === "sleep" && (
          <div>
            <SleepViz hours={a.sleep ?? 7} />
            <BigSlider value={a.sleep ?? 7} min={4} max={10} step={0.5} unit="h" format={(v) => String(v).replace(".", ",")} onChange={(v) => set({ sleep: v })} marks={[[4, "4 h"], [7, "7 h"], [10, "10 h"]]} />
          </div>
        )}

        {k === "recovery" && (
          <div className="grid gap-2 sm:grid-cols-2">
            {([["fresh", "En forme", "Prêt à recommencer", 1], ["light", "Un peu courbaturé", "Ça passe en un jour", 2], ["heavy", "Très courbaturé", "Il me faut plusieurs jours", 3], ["unknown", "Je ne sais pas encore", "Je reprends tout juste", 0]] as const).map(([v, l, s, n]) => (
              <Card key={v} on={a.recovery === v} onClick={() => pick({ recovery: v })} className="flex items-center gap-4 p-5 pr-12">
                <svg viewBox="0 0 60 34" className="h-9 w-16 shrink-0" aria-hidden><path d="M5 30a25 25 0 0150 0" fill="none" stroke="var(--color-line)" strokeWidth="6" strokeLinecap="round" /><motion.path d="M5 30a25 25 0 0150 0" fill="none" stroke={n === 3 ? "var(--color-flare)" : "var(--color-volt)"} strokeWidth="6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: n / 3 || 0.05 }} /></svg>
                <span><span className="block font-semibold">{l}</span><span className="text-sm text-bone/60">{s}</span></span>
              </Card>
            ))}
          </div>
        )}

        {(k === "motivation" || k === "difficulties" || k === "expectations") && (
          <div className="grid gap-2 sm:grid-cols-2">
            {(k === "motivation" ? MOTIVATION : k === "difficulties" ? DIFFICULTIES : EXPECTATIONS).map(([v, l], i) => {
              const list = a[k] as string[] | undefined;
              return (
                <motion.div key={v} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                  <Card multi on={list?.includes(v) ?? false} onClick={() => set({ [k]: toggle(list, v) } as Partial<FunnelAnswers>)} className="flex min-h-16 w-full items-center gap-3 p-4 pr-12">
                    <span aria-hidden className="text-2xl transition-transform duration-300 group-hover:scale-110">{EMO[v] ?? "✨"}</span><span className="font-semibold">{l}</span>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {k === "technique" && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TECHNIQUE.map((t) => { const e = getExercise(t.id)!; return (
              <Card key={t.id} multi on={a.technique?.includes(t.id) ?? false} onClick={() => set({ technique: toggle(a.technique, t.id) })}>
                <ExerciseDemo demo={t.demo} highlight={t.hl} className="aspect-[4/3]" label={e.name} />
                <span className="block p-3"><span className="block text-sm font-semibold leading-tight">{e.name}</span><AiBadge status={e.ai} short className="mt-2" /></span>
              </Card>
            ); })}
          </div>
        )}

        {k === "jumps" && (
          <div className="grid grid-cols-2 gap-3">
            {([[true, "Oui, avec plaisir", "jump-squat"], [false, "Non, sans saut", "squat"]] as const).map(([v, l, demo]) => (
              <Card key={String(v)} on={a.jumps === v} onClick={() => pick({ jumps: v })}>
                <ExerciseDemo demo={demo} className="aspect-[4/3]" label={l} />
                <span className="block p-4 font-semibold">{l}<span className="block text-sm font-normal text-bone/60">{v ? "Squats sautés, burpees, corde…" : "Voisins, articulations, préférence"}</span></span>
              </Card>
            ))}
          </div>
        )}

        {k === "optional" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {(Object.entries(ZONES) as [Zone, string][]).map(([z, l]) => { const on = a.limitations?.includes(z) ?? false; return (
                <motion.button key={z} type="button" whileTap={{ scale: 0.95 }} aria-pressed={on} onClick={() => set({ limitations: toggle(a.limitations, z) })}
                  className={cn("focus-ring flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm", on ? "border-volt bg-volt/10" : "border-line text-bone/75")}>
                  <span className={cn("h-2.5 w-2.5 rounded-full", on ? "bg-volt" : "bg-line")} />{l}
                </motion.button>
              ); })}
            </div>
            <div>
              <p className="text-sm text-bone/70">Âge (facultatif)</p>
              {a.age ? <BigSlider value={a.age} min={14} max={90} unit="ans" onChange={(v) => set({ age: v })} /> : <button type="button" onClick={() => set({ age: 30 })} className="focus-ring mt-2 rounded-full border border-line px-4 py-2 text-sm text-bone/80">Indiquer mon âge</button>}
            </div>
            <p className="text-xs text-mute">Ces informations restent dans ton compte et ne sont jamais transmises à des plateformes publicitaires.</p>
          </div>
        )}
      </div>
    </div>
  );
}
