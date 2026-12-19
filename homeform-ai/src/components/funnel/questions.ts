import type { Category, EquipmentId, Zone } from "@/lib/catalog";
import { CATALOG, isAvailable, normalizeEquipment } from "@/lib/catalog";
import type { Profile } from "@/lib/program/generate";

/** Answers to the NEW questions (the 5 original questions produce the base profile). */
export interface FunnelAnswers {
  experience?: "none" | "lt6m" | "6-24m" | "gt2y";
  mastered?: string[];
  pushupLevel?: "none" | "knees" | "few" | "more";
  pushupMax?: number;
  dumbbellKg?: number[];
  priorities?: Category[];
  plankSec?: number;
  sleep?: number;
  recovery?: "fresh" | "light" | "heavy" | "unknown";
  motivation?: string[];
  difficulties?: string[];
  technique?: string[];
  jumps?: boolean;
  limitations?: Zone[];
  age?: number;
  expectations?: string[];
}

export type QKey = "experience" | "mastered" | "pushups" | "loads" | "priorities" | "plank" | "sleep" | "recovery" | "motivation" | "difficulties" | "technique" | "jumps" | "optional" | "expectations";
export type InfoKey = "info-equipment" | "info-progress" | "info-recovery";
export type Item = { kind: "q"; key: QKey } | { kind: "info"; key: InfoKey };

export const isExperienced = (base: Profile, a: FunnelAnswers) => base.level >= 2 && a.experience !== "none";
export const hasDumbbells = (base: Profile) => normalizeEquipment(base.equipment).some((e) => e === "dumbbells" || e === "dumbbells-light");

/** Order of the new screens. Questions adapt to the answers (no load question for beginners…). */
export function flow(base: Profile, a: FunnelAnswers): Item[] {
  const items: Item[] = [
    { kind: "q", key: "experience" },
    { kind: "q", key: "mastered" },
    { kind: "info", key: "info-equipment" },
    { kind: "q", key: "pushups" },
  ];
  if (hasDumbbells(base) && isExperienced(base, a)) items.push({ kind: "q", key: "loads" });
  items.push(
    { kind: "q", key: "priorities" },
    { kind: "q", key: "plank" },
    { kind: "info", key: "info-progress" },
    { kind: "q", key: "sleep" },
    { kind: "q", key: "recovery" },
    { kind: "info", key: "info-recovery" },
    { kind: "q", key: "motivation" },
    { kind: "q", key: "difficulties" },
    { kind: "q", key: "technique" },
    { kind: "q", key: "jumps" },
    { kind: "q", key: "optional" },
    { kind: "q", key: "expectations" },
  );
  return items;
}

export const LEGACY_COUNT = 5;

export const TITLES: Record<QKey, string> = {
  experience: "Depuis combien de temps fais-tu de la musculation ?",
  mastered: "Quels exercices maîtrises-tu déjà ?",
  pushups: "Où en es-tu aux pompes ?",
  loads: "Quels poids d’haltères as-tu ?",
  priorities: "Quels muscles veux-tu travailler en priorité ?",
  plank: "Combien de temps tiens-tu la planche ?",
  sleep: "Combien d’heures dors-tu par nuit ?",
  recovery: "Le lendemain d’une séance, tu te sens…",
  motivation: "Qu’est-ce qui te motive ?",
  difficulties: "Qu’est-ce qui t’a freiné jusqu’ici ?",
  technique: "Sur quels mouvements veux-tu des corrections ?",
  jumps: "Les exercices avec sauts, ça te va ?",
  optional: "Des zones à ménager ?",
  expectations: "Qu’attends-tu de HomeForm AI ?",
};

export const SUBTITLES: Partial<Record<QKey, string>> = {
  mastered: "Plusieurs choix possibles. On partira de ce que tu sais déjà faire.",
  pushups: "Pour régler la bonne variante dès la première séance.",
  loads: "Les charges proposées partiront de tes vrais poids, sans aller jusqu’à l’échec.",
  priorities: "Touche la silhouette. Rien de prioritaire ? Continue simplement.",
  plank: "Fais le test maintenant avec le chrono, ou choisis une estimation.",
  sleep: "La récupération fait partie de l’entraînement.",
  technique: "L’analyse vidéo indique honnêtement les mouvements déjà analysés par l’IA.",
  optional: "Facultatif. Ce n’est pas un diagnostic : en cas de douleur ou de problème de santé, demande l’avis d’un professionnel.",
};

export const MOTIVATION = [["strong", "Me sentir plus fort"], ["look", "Me sentir bien dans mon corps"], ["health", "Prendre soin de ma santé"], ["sport", "Un objectif sportif"], ["daily", "Mieux bouger au quotidien"], ["proud", "Me prouver que j’en suis capable"]] as const;
export const DIFFICULTIES = [["time", "Le manque de temps"], ["what", "Ne pas savoir quoi faire"], ["form", "Peur de mal faire les mouvements"], ["motivation", "Motivation qui retombe"], ["progress", "Pas de progrès visibles"], ["discomfort", "Inconfort pendant l’effort"]] as const;
export const EXPECTATIONS = [["video", "Corriger ma technique en vidéo"], ["program", "Un programme qui s’adapte à moi"], ["tracking", "Suivre mes progrès"], ["coach", "Un coach IA pour mes questions"], ["guided", "Des séances guidées pas à pas"]] as const;

/** Exercises offered in "mastered", limited to what the declared equipment allows. */
export function masteredOptions(equipment: EquipmentId[]) {
  const ids = ["squat", "reverse-lunge", "knee-pushup", "pushup", "plank", "glute-bridge", "pullup", "goblet-squat", "db-row", "db-lunge", "band-row", "dead-bug"];
  const owned = normalizeEquipment(equipment);
  return ids.map((id) => CATALOG.find((e) => e.id === id)!).filter((e) => e && isAvailable(e, owned));
}

export const TECHNIQUE = [
  { id: "squat", demo: "squat", hl: "knee" },
  { id: "pushup", demo: "pushup", hl: "elbow" },
  { id: "reverse-lunge", demo: "lunge", hl: "knee" },
  { id: "romanian-deadlift", demo: "hinge", hl: "hip" },
  { id: "db-shoulder-press", demo: "press", hl: "elbow" },
  { id: "pullup", demo: "pullup", hl: "elbow" },
] as const;

/** Final profile: base profile (5 original questions) + new answers. Health fields stay optional. */
export function buildProfile(base: Profile, a: FunnelAnswers): Profile {
  return {
    ...base,
    experience: a.experience,
    priorities: a.priorities?.length ? a.priorities : undefined,
    jumps: a.jumps,
    limitations: a.limitations?.length ? a.limitations : undefined,
    age: a.age,
    equipmentDetails: a.dumbbellKg?.length ? { ...(base.equipmentDetails ?? {}), dumbbellKg: a.dumbbellKg, dumbbellCount: 2 } : base.equipmentDetails,
    funnel: {
      mastered: a.mastered ?? [], pushupLevel: a.pushupLevel ?? null, pushupMax: a.pushupMax ?? null, plankSec: a.plankSec ?? null,
      sleep: a.sleep ?? null, recovery: a.recovery ?? null, motivation: a.motivation ?? [], difficulties: a.difficulties ?? [],
      technique: a.technique ?? [], expectations: a.expectations ?? [],
    },
  };
}
