"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { Profile } from "@/lib/program/generate";
import { normalizeEquipment } from "@/lib/catalog";
import {
  DAYS_OPTIONS, DEFAULT_PROFILE, EXPERIENCE_OPTIONS, GOAL_OPTIONS, LEVEL_OPTIONS, MINUTES_OPTIONS, PRIORITY_OPTIONS, TITLES, ZONE_OPTIONS,
  programTypeOptions, visibleSteps, type StepKey,
} from "./quiz";
import { Chip, EquipmentDetailsForm, EquipmentPicker } from "./EquipmentPicker";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

function Options<T extends string | number | boolean>({ options, value, onPick }: { options: [T, string][]; value: unknown; onPick: (v: T) => void }) {
  return (
    <div className={cn("mt-5 grid gap-2", options.length > 4 ? "sm:grid-cols-2" : "")} role="radiogroup">
      {options.map(([val, label]) => {
        const sel = value === val;
        return (
          <button key={String(val)} type="button" role="radio" aria-checked={sel} onClick={() => onPick(val)}
            className={cn("focus-ring flex min-h-14 items-center justify-between rounded-2xl border px-5 py-3 text-left text-[15px] transition-colors", sel ? "border-volt bg-volt/10 text-bone" : "border-line hover:border-bone/30")}>
            {label}
            <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", sel ? "border-volt bg-volt" : "border-bone/30")}>
              {sel && <svg viewBox="0 0 12 12" className="h-3 w-3 text-ink"><path d="M2 6l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

const MULTI: StepKey[] = ["equipment", "details", "priorities", "optional"];

/** Dynamic questionnaire: only the useful questions, with visible progress. */
export function ProfileQuiz({ initial, onDone, submitLabel = "Voir mon programme", compact, short }: { initial?: Partial<Profile>; onDone: (p: Profile) => void; submitLabel?: string; compact?: boolean; short?: boolean }) {
  const [p, setP] = useState<Profile>(() => ({ ...DEFAULT_PROFILE, ...initial, equipment: normalizeEquipment(initial?.equipment ?? DEFAULT_PROFILE.equipment) }));
  const [i, setI] = useState(0);
  const steps = useMemo(() => visibleSteps(p, short), [p, short]);
  const idx = Math.min(i, steps.length - 1);
  const key = steps[idx];
  const last = idx === steps.length - 1;
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));
  const next = () => (last ? onDone(p) : setI(idx + 1));
  const pick = (patch: Partial<Profile>) => { set(patch); if (!last) setTimeout(() => setI(idx + 1), 180); };

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-mute">Question {idx + 1}/{steps.length}</p>
        {idx > 0 && <button onClick={() => setI(idx - 1)} className="focus-ring font-mono text-xs uppercase tracking-[0.14em] text-bone/70 hover:text-bone">← Retour</button>}
      </div>
      <div className="mt-3 flex gap-1.5" aria-hidden>
        {steps.map((_, k) => <span key={k} className={cn("h-1 flex-1 rounded-full transition-colors", k <= idx ? "bg-volt" : "bg-line")} />)}
      </div>
      <AnimatePresence mode="wait">
        <motion.fieldset key={key} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="mt-6">
          <legend className={cn("font-bold tracking-tight [font-stretch:85%]", compact ? "text-2xl" : "text-3xl sm:text-4xl")}>{TITLES[key]}</legend>

          {key === "goal" && <Options options={GOAL_OPTIONS} value={p.goal} onPick={(goal) => pick({ goal })} />}
          {key === "level" && <Options options={LEVEL_OPTIONS} value={p.level} onPick={(level) => pick({ level })} />}
          {key === "experience" && <Options options={EXPERIENCE_OPTIONS} value={p.experience} onPick={(experience) => pick({ experience })} />}
          {key === "days" && <Options options={DAYS_OPTIONS} value={p.days} onPick={(days) => pick({ days })} />}
          {key === "minutes" && <Options options={MINUTES_OPTIONS} value={p.minutes} onPick={(minutes) => pick({ minutes })} />}
          {key === "programType" && <Options options={programTypeOptions(p.equipment)} value={p.programType ?? "auto"} onPick={(programType) => pick({ programType })} />}
          {key === "preference" && <Options options={[["bodyweight", "Plutôt au poids du corps"], ["equipment", "Plutôt avec mon matériel"], ["mix", "Un mélange des deux"]]} value={p.preference} onPick={(preference) => pick({ preference: preference as Profile["preference"] })} />}
          {key === "jumps" && <Options options={[[true, "Oui, les sauts me conviennent"], [false, "Non, sans saut (voisins, articulations, préférence)"]]} value={p.jumps} onPick={(jumps) => pick({ jumps })} />}

          {key === "equipment" && (
            <div className="mt-5">
              <p className="mb-4 text-sm text-mute">Plusieurs choix possibles. Aucun exercice ne te sera proposé sans le matériel nécessaire. Modifiable à tout moment dans ton compte.</p>
              <EquipmentPicker value={p.equipment} onChange={(equipment) => set({ equipment })} />
            </div>
          )}
          {key === "details" && <div className="mt-5"><EquipmentDetailsForm equipment={p.equipment} value={p.equipmentDetails ?? {}} onChange={(equipmentDetails) => set({ equipmentDetails })} /></div>}
          {key === "priorities" && (
            <div className="mt-5">
              <p className="mb-4 text-sm text-mute">Facultatif : ces groupes seront favorisés dans le choix des exercices.</p>
              <div className="flex flex-wrap gap-2">
                {PRIORITY_OPTIONS.map(([c, l]) => { const on = p.priorities?.includes(c) ?? false; return <Chip key={c} on={on} onClick={() => set({ priorities: on ? p.priorities!.filter((x) => x !== c) : [...(p.priorities ?? []), c] })}>{l}</Chip>; })}
              </div>
            </div>
          )}
          {key === "optional" && (
            <div className="mt-5 space-y-6">
              <div>
                <p className="text-sm font-semibold">Zones à ménager</p>
                <p className="mt-1 text-sm text-mute">Les exercices qui sollicitent fortement ces zones seront évités. Ce n’est pas un diagnostic : en cas de douleur ou de problème de santé, demande l’avis d’un professionnel de santé.</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ZONE_OPTIONS.map(([z, l]) => { const on = p.limitations?.includes(z) ?? false; return <Chip key={z} on={on} onClick={() => set({ limitations: on ? p.limitations!.filter((x) => x !== z) : [...(p.limitations ?? []), z] })}>{l}</Chip>; })}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {([["age", "Âge", "ans", 13, 100], ["weightKg", "Poids", "kg", 30, 300], ["heightCm", "Taille", "cm", 120, 230]] as const).map(([k, l, u, min, max]) => (
                  <label key={k} className="block">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{l}</span>
                    <span className="mt-1 flex items-center gap-2">
                      <input inputMode="numeric" defaultValue={p[k] ?? ""} onChange={(e) => { const n = Number(e.target.value); set({ [k]: Number.isFinite(n) && n >= min && n <= max ? n : undefined } as Partial<Profile>); }}
                        className="focus-ring h-11 w-full rounded-xl border border-line bg-ink-2 px-3 text-right font-mono" placeholder="—" />
                      <span className="text-sm text-mute">{u}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-mute">Facultatif et modifiable. Ces informations restent dans ton compte et ne servent qu’à adapter tes séances.</p>
            </div>
          )}
        </motion.fieldset>
      </AnimatePresence>
      {(MULTI.includes(key) || last) && (
        <Button className="mt-6 w-full sm:w-auto" size="lg" arrow onClick={next}>{last ? submitLabel : "Continuer"}</Button>
      )}
    </div>
  );
}
