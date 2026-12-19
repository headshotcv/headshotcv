import { LOWER } from "./data-lower.ts";
import { UPPER } from "./data-upper.ts";
import { CORE } from "./data-core.ts";
import { meets, reqIds, type EquipmentId } from "./equipment.ts";
import type { AiStatus, CatalogExercise, Category, GoalTag, Muscle, Zone } from "./types.ts";
import type { AnalysisId } from "../analysis/profiles.ts";

export * from "./types.ts";
export * from "./equipment.ts";

/**
 * Variants analysed by the EXPERIMENTAL engine (same primary joint as the movement profile).
 * Not listed = guided exercise without AI analysis (the measured angle would not describe it well:
 * lateral or walking lunges, knee push-ups, front raises, negatives, jumps…).
 */
const EXPERIMENTAL: Record<string, AnalysisId> = {
  "chair-squat": "squat", "sumo-squat": "squat", "pause-squat": "squat", "slow-squat": "squat", "partial-squat": "squat", "deep-squat": "squat",
  "db-squat": "squat", "backpack-squat": "squat", "goblet-squat": "squat", "front-squat": "squat", "back-squat": "squat", "band-squat": "squat",
  "wide-pushup": "pushup", "close-pushup": "pushup", "diamond-pushup": "pushup", "decline-pushup": "pushup", "pause-pushup": "pushup", "slow-pushup": "pushup",
  "weighted-pushup": "pushup", "band-pushup": "pushup", "parallette-pushup": "pushup",
  "front-lunge": "lunge", "reverse-lunge": "lunge", "split-squat": "lunge", "db-lunge": "lunge", "backpack-lunge": "lunge", "bulgarian-split-squat": "lunge", "weighted-bulgarian": "lunge",
  "glute-bridge": "bridge", "single-leg-bridge": "bridge", "weighted-bridge": "bridge", "hip-thrust": "bridge", "weighted-hip-thrust": "bridge", "band-hip-thrust": "bridge",
  "db-curl": "curl", "barbell-curl": "curl", "bottle-curl": "curl", "backpack-curl": "curl", "band-curl": "curl", "hammer-curl": "curl", "alt-curl": "curl", "concentration-curl": "curl", "reverse-curl": "curl",
  "db-shoulder-press": "press", "barbell-press": "press", "bottle-press": "press", "band-press": "press", "arnold-press": "press",
  pullup: "pullup", chinup: "pullup", "neutral-pullup": "pullup", "band-pullup": "pullup", "weighted-pullup": "pullup", "pause-pullup": "pullup",
  "lateral-raise": "lateral-raise", "band-lateral-raise": "lateral-raise", "bottle-lateral-raise": "lateral-raise",
};

/** Every exercise, including retired ids kept for old programmes and logs. */
export const ALL_EXERCISES: CatalogExercise[] = [...LOWER, ...UPPER, ...CORE].map((e) => (EXPERIMENTAL[e.id] && e.ai === "guided" ? { ...e, ai: "experimental" as const, analysis: EXPERIMENTAL[e.id] } : e));
/** Exercises shown and recommended. */
export const CATALOG: CatalogExercise[] = ALL_EXERCISES.filter((e) => !e.retired);

const INDEX = new Map(ALL_EXERCISES.map((e) => [e.id, e]));
export const getExercise = (id: string) => INDEX.get(id);

export function isAvailable(e: CatalogExercise, owned: readonly EquipmentId[]) {
  return meets(e.equipment, owned);
}

export interface Constraints {
  equipment: readonly EquipmentId[];
  jumps?: boolean;
  limitations?: readonly Zone[];
  maxLevel?: 1 | 2 | 3;
}

export function allowed(e: CatalogExercise, c: Constraints) {
  if (e.retired) return false;
  if (!isAvailable(e, c.equipment)) return false;
  if (c.jumps === false && (e.jump || e.impact === "high")) return false;
  if (c.limitations?.length && e.stress.some((z) => c.limitations!.includes(z))) return false;
  if (c.maxLevel && e.level > c.maxLevel) return false;
  return true;
}

/**
 * Closest easier exercise that respects the constraints: follows the "easier" chain, then the
 * low-impact and no-equipment alternatives, then the same family/pattern at a lower level.
 */
export function easierAlternative(e: CatalogExercise, c: Constraints): CatalogExercise | undefined {
  const seen = new Set<string>([e.id]);
  let cur: CatalogExercise | undefined = e;
  for (let i = 0; i < 6 && cur; i++) {
    const nextId: string | undefined = cur.easier ?? cur.lowImpactAlt ?? cur.noEquipmentAlt;
    if (!nextId || seen.has(nextId)) break;
    seen.add(nextId);
    cur = getExercise(nextId);
    if (cur && allowed(cur, c)) return cur;
  }
  return CATALOG.filter((x) => x.id !== e.id && x.move === e.move && x.level <= e.level && allowed(x, c)).sort((a, b) => b.level - a.level || Number(a.family !== e.family) - Number(b.family !== e.family))[0];
}

/** Substitute when the exercise is not possible with the declared equipment. */
export function substitute(e: CatalogExercise, c: Constraints): CatalogExercise | undefined {
  if (allowed(e, c)) return e;
  for (const id of [e.noEquipmentAlt, e.lowImpactAlt, e.easier]) {
    const x = id ? getExercise(id) : undefined;
    if (x && allowed(x, c)) return x;
  }
  return CATALOG.filter((x) => x.move === e.move && allowed(x, c)).sort((a, b) => Math.abs(a.level - e.level) - Math.abs(b.level - e.level) || Number(a.family !== e.family) - Number(b.family !== e.family))[0];
}

export interface LibraryFilter {
  q?: string;
  category?: Category | "";
  equipment?: EquipmentId | "" | "mine" | "none";
  owned?: readonly EquipmentId[];
  level?: 1 | 2 | 3 | 0;
  goal?: GoalTag | "";
  load?: "" | "loaded" | "bodyweight";
  jump?: "" | "jump" | "nojump";
  ai?: AiStatus | "";
  unit?: "" | "reps" | "seconds";
  favorites?: readonly string[] | null;
  muscle?: Muscle | "";
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function filterExercises(list: readonly CatalogExercise[], f: LibraryFilter) {
  const q = f.q ? norm(f.q.trim()) : "";
  return list.filter((e) => {
    if (q && !norm(`${e.name} ${e.nameEn} ${e.family}`).includes(q)) return false;
    if (f.category && !e.categories.includes(f.category)) return false;
    if (f.muscle && e.primary !== f.muscle && !e.secondary.includes(f.muscle)) return false;
    if (f.equipment === "none" && reqIds(e.equipment).some((x) => x !== "none" && x !== "wall" && x !== "mat")) return false;
    if (f.equipment === "mine" && !isAvailable(e, f.owned ?? [])) return false;
    if (f.equipment && f.equipment !== "none" && f.equipment !== "mine" && !reqIds(e.equipment).includes(f.equipment)) return false;
    if (f.level && e.level !== f.level) return false;
    if (f.goal && !e.goals.includes(f.goal)) return false;
    if (f.load === "loaded" && !e.loaded) return false;
    if (f.load === "bodyweight" && e.loaded) return false;
    if (f.jump === "jump" && !e.jump) return false;
    if (f.jump === "nojump" && e.jump) return false;
    if (f.ai && e.ai !== f.ai) return false;
    if (f.unit && e.unit !== f.unit) return false;
    if (f.favorites && !f.favorites.includes(e.id)) return false;
    return true;
  });
}

/** Same family, other variants (for the detail sheet). */
export function variantsOf(e: CatalogExercise) {
  return CATALOG.filter((x) => x.family === e.family && x.id !== e.id);
}
