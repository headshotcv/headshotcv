import type { Req } from "./equipment.ts";
import type { DemoKey } from "../program/poses.ts";

export const CATEGORIES = {
  jambes: "Jambes et quadriceps",
  fessiers: "Fessiers et ischio-jambiers",
  mollets: "Mollets",
  pectoraux: "Pectoraux",
  dos: "Dos",
  epaules: "Épaules",
  biceps: "Biceps et avant-bras",
  triceps: "Triceps",
  abdos: "Abdominaux et gainage",
  cardio: "Cardio et explosivité",
  mobilite: "Mobilité et récupération",
} as const;
export type Category = keyof typeof CATEGORIES;

export const MUSCLES = {
  quadriceps: "Quadriceps",
  fessiers: "Fessiers",
  ischios: "Ischio-jambiers",
  adducteurs: "Adducteurs",
  abducteurs: "Moyen fessier",
  mollets: "Mollets",
  pectoraux: "Pectoraux",
  "dorsaux": "Grand dorsal",
  "haut-dos": "Haut du dos (trapèzes, rhomboïdes)",
  lombaires: "Lombaires",
  "deltoides-ant": "Épaules (avant)",
  "deltoides-lat": "Épaules (côté)",
  "deltoides-post": "Épaules (arrière)",
  coiffe: "Coiffe des rotateurs",
  biceps: "Biceps",
  "avant-bras": "Avant-bras",
  triceps: "Triceps",
  abdos: "Grand droit de l’abdomen",
  obliques: "Obliques",
  transverse: "Sangle profonde",
  "flechisseurs-hanche": "Fléchisseurs de hanche",
  cardio: "Système cardio-respiratoire",
  "corps-entier": "Corps entier",
} as const;
export type Muscle = keyof typeof MUSCLES;

/** Movement patterns used by the programme generator (one slot = one pattern). */
export type Move =
  | "squat" | "lunge" | "hinge" | "bridge" | "hip-iso" | "knee-iso" | "calf"
  | "push" | "vpush" | "pull" | "vpull" | "fly" | "shoulder-iso" | "shoulder-health"
  | "curl" | "triceps" | "grip"
  | "core-front" | "core-side" | "core-rot" | "core-flex" | "core-dyn"
  | "cardio" | "cardio-machine" | "mobility" | "stretch" | "breathing";

/** Body zones a movement loads heavily, used for optional "zones à ménager". */
export type Zone = "knees" | "back" | "shoulders" | "wrists" | "hips" | "ankles";
export const ZONES: Record<Zone, string> = { knees: "Genoux", back: "Bas du dos", shoulders: "Épaules", wrists: "Poignets", hips: "Hanches", ankles: "Chevilles" };

export type GoalTag = "force" | "muscle" | "endurance" | "mobilite" | "cardio" | "technique" | "callisthenie" | "remise";
export const GOAL_TAGS: Record<GoalTag, string> = { force: "Force", muscle: "Prise de muscle", endurance: "Endurance", mobilite: "Mobilité", cardio: "Cardio", technique: "Technique", callisthenie: "Callisthénie", remise: "Remise en forme" };

/** Honest status of the video analysis for an exercise. */
export type AiStatus = "available" | "experimental" | "guided";
export const AI_LABEL: Record<AiStatus, string> = { available: "Analyse IA disponible", experimental: "Analyse IA expérimentale", guided: "Exercice guidé sans analyse IA" };

/** Legacy patterns used by the first version of the app (kept for existing screens). */
export type LegacyPattern = "legs" | "push" | "pull" | "core" | "posterior" | "conditioning";

export interface CatalogExercise {
  id: string;
  family: string;
  name: string;
  nameEn: string;
  categories: Category[];
  move: Move;
  /** legacy field used by older screens */
  pattern: LegacyPattern;
  primary: Muscle;
  secondary: Muscle[];
  equipment: readonly Req[];
  level: 1 | 2 | 3;
  unit: "reps" | "seconds";
  perSide: boolean;
  /** default work per set for level 1/2/3 (reps or seconds) */
  base: [number, number, number];
  rest: number;
  loaded: boolean;
  jump: boolean;
  impact: "low" | "high";
  stress: Zone[];
  goals: GoalTag[];
  start: string;
  steps: string[];
  end: string;
  breathing: string;
  mistakes: string[];
  safety: string[];
  cue: string;
  easier?: string;
  harder?: string;
  noEquipmentAlt?: string;
  lowImpactAlt?: string;
  ai: AiStatus;
  /** analysis engine profile when ai !== "guided" */
  analysis?: import("../analysis/profiles.ts").AnalysisId;
  demo?: DemoKey;
  /** compat: flattened instructions */
  instructions: string[];
  /** kept only so that old programmes and logs still resolve; never recommended */
  retired?: boolean;
}
