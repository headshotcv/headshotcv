"use client";
/**
 * The 5 ORIGINAL questions with an immersive card presentation (V2 funnel only).
 * Questions, answers, order and stored values come verbatim from LEGACY_QUESTIONS; only the
 * presentation (emoji, illustration, short description, selection animation) is added.
 * The original component (LegacyProfileQuiz) is still used unchanged on the landing page and ?v=classic.
 */
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Profile } from "@/lib/program/generate";
import type { DemoKey } from "@/lib/program/poses";
import { LEGACY_DEFAULT_PROFILE, LEGACY_QUESTIONS } from "@/components/program/legacyQuiz";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { Button } from "@/components/ui/Button";
import { Emo } from "@/components/ui/fx";
import { cn } from "@/lib/cn";

type Deco = { emo: string; desc: string; demo?: DemoKey };
/** presentation only, keyed by the original stored value */
const DECO: Record<string, Record<string, Deco>> = {
  goal: {
    debuter: { emo: "🌱", desc: "Apprendre les bons gestes, en douceur.", demo: "squat" },
    renforcement: { emo: "💪", desc: "Plus fort, plus tonique, tout le corps.", demo: "plank" },
    haut: { emo: "🏋️", desc: "Pectoraux, dos, épaules et bras.", demo: "pushup" },
    bas: { emo: "🦵", desc: "Jambes, fessiers et mollets.", demo: "lunge" },
    fullbody: { emo: "🏠", desc: "Tout le corps, à la maison, sans rien.", demo: "mountain-climber" },
    pompes: { emo: "🔥", desc: "Enchaîner plus de pompes, plus propres.", demo: "pushup" },
  },
  level: {
    "1": { emo: "🐣", desc: "Je commence ou je reprends." },
    "2": { emo: "⚡", desc: "Je m’entraîne déjà de temps en temps." },
    "3": { emo: "🚀", desc: "Je connais les mouvements de base." },
  },
  days: { "2": { emo: "🗓️", desc: "Idéal pour démarrer" }, "3": { emo: "🗓️", desc: "Le bon équilibre" }, "4": { emo: "🗓️", desc: "Progression rapide" }, "5": { emo: "🗓️", desc: "Rythme soutenu" } },
  minutes: { "15": { emo: "⏱️", desc: "Court et efficace" }, "25": { emo: "⏱️", desc: "Séance complète" }, "40": { emo: "⏱️", desc: "Volume maximal" } },
  equipment: {
    chair: { emo: "🪑", desc: "Dips, step-up, squats assistés" },
    mat: { emo: "🧘", desc: "Gainage, abdos, mobilité" },
    band: { emo: "🎗️", desc: "Tirages, épaules, résistance" },
    dumbbells: { emo: "🏋️", desc: "Charges progressives" },
    bar: { emo: "🔩", desc: "Tractions et suspension" },
  },
};

const WEEK = ["L", "M", "M", "J", "V", "S", "D"];
const SPREAD: Record<number, number[]> = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4] };

function Check({ on, multi }: { on: boolean; multi: boolean }) {
  return (
    <span className={cn("absolute right-3 top-3 z-10 flex h-6 w-6 items-center justify-center border transition-colors", multi ? "rounded-lg" : "rounded-full", on ? "border-volt bg-volt" : "border-bone/30 bg-black/40")}>
      <AnimatePresence>{on && <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} viewBox="0 0 12 12" className="h-3 w-3 text-ink"><path d="M2 6l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="2.2" /></motion.svg>}</AnimatePresence>
    </span>
  );
}

export function LegacyCards({ initial, onDone, onStep }: { initial?: Partial<Profile>; onDone: (p: Profile) => void; onStep?: (i: number) => void }) {
  const [p, setP] = useState<Profile>({ ...LEGACY_DEFAULT_PROFILE, equipment: [], ...initial });
  const [i, setI] = useState(0);
  useEffect(() => { onStep?.(i); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const q = LEGACY_QUESTIONS[i];
  const last = i === LEGACY_QUESTIONS.length - 1;
  const key = q.key as string;
  const selected = (val: unknown) => (q.multi ? p.equipment.includes(val as never) : (p as unknown as Record<string, unknown>)[q.key] === val);
  const choose = (val: unknown) => {
    if (q.multi) { setP({ ...p, equipment: p.equipment.includes(val as never) ? p.equipment.filter((e) => e !== val) : [...p.equipment, val as never] }); return; }
    setP({ ...p, [q.key]: val } as Profile);
    if (!last) setTimeout(() => setI((x) => x + 1), 260);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-mute">Question {i + 1}/{LEGACY_QUESTIONS.length}</p>
        {i > 0 && <button type="button" onClick={() => setI(i - 1)} className="focus-ring font-mono text-xs uppercase tracking-[0.14em] text-bone/70 hover:text-bone">← Retour</button>}
      </div>
      <div className="mt-3 flex gap-1.5" aria-hidden>{LEGACY_QUESTIONS.map((_, k) => <span key={k} className={cn("h-1 flex-1 rounded-full transition-colors duration-500", k <= i ? "bg-volt" : "bg-line")} />)}</div>
      <AnimatePresence mode="wait">
        <motion.fieldset key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="mt-6">
          <legend className="text-3xl font-bold tracking-tight [font-stretch:85%] sm:text-4xl">{q.q}</legend>
          {q.multi && <p className="mt-2 text-sm text-mute">Plusieurs choix possibles. Rien ? Laisse vide : tout fonctionne au poids du corps.</p>}
          <div className={cn("mt-6 grid gap-3", key === "goal" ? "grid-cols-2 sm:grid-cols-3" : key === "equipment" ? "grid-cols-2 sm:grid-cols-3" : key === "days" ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-3")}>
            {q.options.map(([val, label], k) => {
              const on = selected(val);
              const d = DECO[key]?.[String(val)];
              return (
                <motion.button key={String(val)} type="button" role={q.multi ? "checkbox" : "radio"} aria-checked={on} onClick={() => choose(val)}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, scale: on ? 1.02 : 1 }} transition={{ delay: k * 0.05, type: "spring", stiffness: 260, damping: 22 }} whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
                  className={cn("focus-ring group relative flex flex-col overflow-hidden rounded-[22px] border text-left transition-[border,background,box-shadow] duration-300",
                    on ? "border-volt bg-volt/[0.08] shadow-[0_0_0_1px_var(--color-volt),0_18px_50px_-20px_rgba(212,255,58,0.6)]" : "border-line bg-ink-2 hover:border-bone/30")}>
                  <Check on={on} multi={q.multi} />
                  {key === "goal" && d?.demo && (
                    <div className="relative">
                      <ExerciseDemo demo={d.demo} skeleton={false} className="aspect-[4/3]" label={label} />
                      <Emo className="absolute bottom-2 left-3 text-3xl drop-shadow-[0_4px_10px_rgba(0,0,0,0.6)] transition-transform duration-300 group-hover:scale-110">{d.emo}</Emo>
                    </div>
                  )}
                  {key === "level" && (
                    <div className="flex h-24 items-end gap-1.5 px-5 pt-5" aria-hidden>
                      {[1, 2, 3].map((b) => <motion.span key={b} animate={{ height: `${b <= (val as number) ? 30 + b * 22 : 18}%`, opacity: b <= (val as number) ? 1 : 0.35 }} className={cn("w-4 rounded-md", b <= (val as number) ? "bg-volt" : "bg-line")} />)}
                      <Emo className="ml-auto text-4xl">{d?.emo ?? ""}</Emo>
                    </div>
                  )}
                  {key === "days" && (
                    <div className="flex gap-1 px-4 pt-5" aria-hidden>
                      {WEEK.map((w, j) => <span key={j} className={cn("flex h-7 flex-1 items-center justify-center rounded-md font-mono text-[10px]", SPREAD[val as number]?.includes(j) ? (on ? "bg-volt text-ink" : "bg-volt/60 text-ink") : "bg-line text-mute")}>{w}</span>)}
                    </div>
                  )}
                  {key === "minutes" && (
                    <div className="flex items-center gap-4 px-5 pt-5" aria-hidden>
                      <svg viewBox="0 0 44 44" className="h-14 w-14 -rotate-90"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--color-line)" strokeWidth="5" /><motion.circle cx="22" cy="22" r="18" fill="none" stroke="var(--color-volt)" strokeWidth="5" strokeLinecap="round" strokeDasharray={113} initial={{ strokeDashoffset: 113 }} animate={{ strokeDashoffset: 113 * (1 - (val as number) / 60) }} transition={{ duration: 0.9, delay: 0.1 + k * 0.08 }} /></svg>
                      <Emo className="text-3xl">⏱️</Emo>
                    </div>
                  )}
                  {key === "equipment" && <Emo className="px-5 pt-5 text-4xl transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">{d?.emo ?? "🏠"}</Emo>}
                  <span className="block p-4 pr-10">
                    <span className="block font-semibold leading-tight">{label}</span>
                    {d?.desc && <span className="mt-1 block text-sm text-bone/60">{d.desc}</span>}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.fieldset>
      </AnimatePresence>
      {last && <Button className="mt-8 w-full sm:w-auto" size="lg" arrow onClick={() => onDone(p)}>Continuer</Button>}
    </div>
  );
}
