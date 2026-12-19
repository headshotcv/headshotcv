import type { AiStatus, CatalogExercise, Category, GoalTag, LegacyPattern, Move, Muscle, Zone } from "./types.ts";
import type { Req } from "./equipment.ts";
import type { DemoKey } from "../program/poses.ts";

export interface FamilyBase {
  categories: Category[];
  move: Move;
  primary: Muscle;
  secondary: Muscle[];
  start: string;
  steps: string[];
  end: string;
  breathing: string;
  mistakes: string[];
  safety: string[];
  cue: string;
  equipment?: readonly Req[];
  level?: 1 | 2 | 3;
  unit?: "reps" | "seconds";
  perSide?: boolean;
  base?: [number, number, number];
  rest?: number;
  loaded?: boolean;
  jump?: boolean;
  impact?: "low" | "high";
  stress?: Zone[];
  goals?: GoalTag[];
  demo?: DemoKey;
  noEquipmentAlt?: string;
  lowImpactAlt?: string;
}

export type Variant = Partial<Omit<FamilyBase, "steps" | "mistakes" | "safety">> & {
  id: string;
  name: string;
  en: string;
  /** replaces the family steps */
  steps?: string[];
  /** appended to the family steps (what changes in this variant) */
  note?: string;
  /** appended to the family lists */
  mistakes?: string[];
  safety?: string[];
  easier?: string;
  harder?: string;
  ai?: AiStatus;
  analysis?: import("../analysis/profiles.ts").AnalysisId;
  retired?: boolean;
};

const LEGACY: Record<Move, LegacyPattern> = {
  squat: "legs", lunge: "legs", "knee-iso": "legs", calf: "legs",
  hinge: "posterior", bridge: "posterior", "hip-iso": "posterior",
  push: "push", vpush: "push", fly: "push", triceps: "push", "shoulder-iso": "push",
  pull: "pull", vpull: "pull", curl: "pull", grip: "pull", "shoulder-health": "pull",
  "core-front": "core", "core-side": "core", "core-rot": "core", "core-flex": "core", "core-dyn": "core",
  cardio: "conditioning", "cardio-machine": "conditioning",
  mobility: "core", stretch: "core", breathing: "core",
};

export function family(key: string, b: FamilyBase, variants: Variant[]): CatalogExercise[] {
  return variants.map((v) => {
    const steps = v.steps ?? (v.note ? [...b.steps, v.note] : b.steps);
    const start = v.start ?? b.start;
    const end = v.end ?? b.end;
    const move = v.move ?? b.move;
    const loaded = v.loaded ?? b.loaded ?? false;
    const jump = v.jump ?? b.jump ?? false;
    return {
      id: v.id,
      family: key,
      name: v.name,
      nameEn: v.en,
      categories: v.categories ?? b.categories,
      move,
      pattern: LEGACY[move],
      primary: v.primary ?? b.primary,
      secondary: v.secondary ?? b.secondary,
      equipment: v.equipment ?? b.equipment ?? [],
      level: v.level ?? b.level ?? 1,
      unit: v.unit ?? b.unit ?? "reps",
      perSide: v.perSide ?? b.perSide ?? false,
      base: v.base ?? b.base ?? [10, 12, 15],
      rest: v.rest ?? b.rest ?? 60,
      loaded,
      jump,
      impact: v.impact ?? b.impact ?? (jump ? "high" : "low"),
      stress: v.stress ?? b.stress ?? [],
      goals: v.goals ?? b.goals ?? ["remise", "muscle"],
      start,
      steps,
      end,
      breathing: v.breathing ?? b.breathing,
      mistakes: [...b.mistakes, ...(v.mistakes ?? [])],
      safety: [...b.safety, ...(v.safety ?? [])],
      cue: v.cue ?? b.cue,
      easier: v.easier,
      harder: v.harder,
      noEquipmentAlt: v.noEquipmentAlt ?? b.noEquipmentAlt,
      lowImpactAlt: v.lowImpactAlt ?? b.lowImpactAlt,
      ai: v.ai ?? "guided",
      analysis: v.analysis,
      demo: v.demo ?? b.demo,
      instructions: [start, ...steps, end],
      retired: v.retired,
    } satisfies CatalogExercise;
  });
}

/* Shared safety and coaching texts (one source of truth). */
export const S = {
  pain: "Arrête l’exercice en cas de douleur articulaire, de vertige ou de malaise.",
  load: "Choisis une charge qui te laisse 2 à 3 répétitions en réserve : inutile d’aller jusqu’à l’échec.",
  support: "Utilise uniquement un support stable, calé contre un mur et adapté à ton poids. Jamais de support qui glisse ou bascule.",
  bar: "Barre de traction fixée solidement (murale, plafond ou cadre prévu pour). Vérifie sa tenue avant chaque séance. Jamais de porte non équipée.",
  jump: "Réception souple, genoux dans l’axe des pieds, sur un sol non glissant. Évite si tu ressens une gêne aux genoux ou aux chevilles.",
  barbell: "Avec une barre chargée : sol dégagé, colliers de serrage, et jamais seul sous une charge lourde sans système de sécurité.",
  band: "Vérifie l’élastique (pas de fissure) et son point d’ancrage avant chaque série. Ne relâche jamais l’élastique d’un coup.",
  neck: "Garde la nuque neutre, dans le prolongement du dos.",
  back: "Garde le dos neutre : pas d’arrondi du bas du dos sous la charge.",
  stretch: "Étire-toi jusqu’à une tension confortable, jamais jusqu’à la douleur. Pas d’à-coups.",
  machine: "Commence à intensité faible les 3 premières minutes et règle la machine selon la notice du fabricant.",
};
