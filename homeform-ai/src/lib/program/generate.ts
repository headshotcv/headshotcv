/**
 * Programme generator. Deterministic, catalogue-driven:
 * - never selects an exercise whose equipment the user does not own (catalog `allowed`)
 * - respects jumps / optional "zones à ménager" / level
 * - every session = warm-up + main block + cool-down, sized to the available time
 * - targets come from the starting test when available, otherwise from the catalogue per level,
 *   adjusted to the goal. No set is prescribed to failure.
 */
import {
  CATALOG, getExercise, allowed, normalizeEquipment, isAvailable,
  type CatalogExercise, type Category, type Constraints, type EquipmentDetails, type EquipmentId, type Move, type Zone, type BandLevel,
} from "../catalog/index.ts";
import { BAND_LABEL, reqIds } from "../catalog/equipment.ts";

export type Goal =
  | "muscle" | "renforcement" | "endurance" | "mobilite" | "remise" | "force" | "technique" | "entretien" | "calisthenics" | "performance"
  // first-version goals, still accepted
  | "debuter" | "haut" | "bas" | "fullbody" | "pompes";
export type Level = 1 | 2 | 3;

export type ProgramType =
  | "fullbody" | "upper" | "lower" | "push" | "pull" | "legs" | "ppl" | "core" | "chest-triceps" | "back-biceps" | "shoulders-arms"
  | "legs-glutes" | "cardio" | "calisthenics" | "mobility" | "hiit" | "beginner-bw" | "dumbbells" | "bands" | "pullup-bar" | "low-impact" | "comeback";

export interface Baseline { pushupVariant: "pushup" | "knee-pushup" | "incline-pushup"; pushups: number; squats60: number; plank: number; wallSit: number }

export interface Profile {
  goal: Goal;
  level: Level;
  days: number;
  minutes: number;
  equipment: EquipmentId[];
  equipmentDetails?: EquipmentDetails;
  /** results of the starting test, used to size targets */
  baseline?: Baseline;
  programType?: ProgramType | "auto";
  age?: number;
  experience?: "none" | "lt6m" | "6-24m" | "gt2y";
  priorities?: Category[];
  preference?: "bodyweight" | "equipment" | "mix";
  jumps?: boolean;
  limitations?: Zone[];
  weightKg?: number;
  heightCm?: number;
  /** extra answers from the quiz funnel (habits, sleep, motivation…) kept with the profile */
  funnel?: Record<string, string | number | boolean | string[] | number[] | null>;
}

export interface Prescription {
  exerciseId: string;
  sets: number;
  target: number; // reps or seconds
  unit: "reps" | "seconds";
  rest: number; // seconds
  note?: string;
  phase?: "warmup" | "main" | "cooldown";
  /** suggested load, e.g. "8 kg" or "élastique moyen" */
  load?: string;
}

export interface Session { id: string; title: string; focus: string; items: Prescription[]; estMinutes: number }
export interface Week { index: number; theme: string; sessions: Session[] }
export interface Program { id: string; title: string; summary: string; profile: Profile; weeks: Week[]; createdAt: string; type?: ProgramType }

export const GOALS: Record<Goal, { title: string; summary: string }> = {
  muscle: { title: "Prise de muscle", summary: "Du volume progressif sur chaque groupe musculaire, avec des séries exigeantes sans aller à l’échec." },
  renforcement: { title: "Renforcement musculaire", summary: "Renforcer l’ensemble du corps avec une progression régulière." },
  endurance: { title: "Amélioration de l’endurance", summary: "Plus de répétitions, des récupérations courtes et du cardio adapté à ton niveau." },
  mobilite: { title: "Amélioration de la mobilité", summary: "Des séances de mobilité et d’étirements pour bouger plus librement." },
  remise: { title: "Remise en forme", summary: "Reprendre une activité régulière, progressivement et sans se blesser." },
  force: { title: "Développement de la force", summary: "Moins de répétitions, des variantes plus exigeantes et des récupérations longues." },
  technique: { title: "Amélioration de la technique", summary: "Des tempos lents et des pauses pour maîtriser chaque mouvement." },
  entretien: { title: "Entretien physique", summary: "Garder ta forme avec des séances complètes et raisonnables." },
  calisthenics: { title: "Progression en callisthénie", summary: "Tractions, pompes, gainage : une progression au poids du corps vers des variantes avancées." },
  performance: { title: "Performances sportives", summary: "Force, explosivité et endurance pour soutenir ta pratique sportive." },
  debuter: { title: "Débuter la musculation chez soi", summary: "Apprendre les mouvements de base, poser une routine régulière et construire une première base de force." },
  haut: { title: "Haut du corps", summary: "Priorité aux poussées, aux tirages et au gainage, avec un entretien des jambes." },
  bas: { title: "Bas du corps", summary: "Priorité aux jambes et aux fessiers : squats, fentes, ponts et maintiens." },
  fullbody: { title: "Full body sans matériel", summary: "Des séances complètes qui sollicitent tout le corps, sans matériel." },
  pompes: { title: "Progression aux pompes", summary: "Une échelle de variantes pour progresser vers des pompes complètes et plus nombreuses." },
};

type Slot = Move | Move[];
interface Day { name: string; slots: Slot[] }
interface TypeDef { title: string; summary: string; days: Day[]; requires?: EquipmentId[][]; prefer?: EquipmentId[]; circuit?: boolean; jumps?: false; levelCap?: Level }

const FB_A: Day = { name: "Full body A", slots: ["squat", "push", ["pull", "vpull"], ["hinge", "bridge"], "core-front"] };
const FB_B: Day = { name: "Full body B", slots: ["lunge", ["vpush", "push"], ["vpull", "pull"], "bridge", ["core-rot", "core-flex"]] };
const FB_C: Day = { name: "Full body C", slots: [["hinge", "bridge"], "push", "pull", ["lunge", "squat"], "core-dyn"] };
const UP_A: Day = { name: "Haut du corps", slots: ["push", ["pull", "vpull"], "vpush", ["vpull", "pull"], "curl", "triceps"] };
const UP_B: Day = { name: "Haut du corps B", slots: ["vpush", "pull", "push", "shoulder-health", ["triceps", "curl"], "core-front"] };
const LO_A: Day = { name: "Bas du corps", slots: ["squat", ["hinge", "bridge"], "lunge", "calf", "core-front"] };
const LO_B: Day = { name: "Bas du corps B", slots: ["lunge", "bridge", ["knee-iso", "squat"], "hip-iso", "calf", "core-side"] };
const PUSH: Day = { name: "Push", slots: ["push", "vpush", ["fly", "push"], "shoulder-iso", "triceps"] };
const PULL: Day = { name: "Pull", slots: [["vpull", "pull"], "pull", "shoulder-health", "curl", ["grip", "curl"]] };
const LEGS: Day = { name: "Legs", slots: ["squat", ["hinge", "bridge"], "lunge", ["bridge", "hip-iso"], "calf"] };
const CORE_D: Day = { name: "Abdos et gainage", slots: ["core-front", "core-flex", "core-rot", "core-side", "core-dyn"] };

export const PROGRAM_TYPES: Record<ProgramType, TypeDef> = {
  fullbody: { title: "Full Body", summary: "Tout le corps à chaque séance.", days: [FB_A, FB_B, FB_C] },
  upper: { title: "Haut / Bas du corps", summary: "Alternance haut du corps et bas du corps.", days: [UP_A, UP_B] },
  lower: { title: "Bas du corps", summary: "Quadriceps, fessiers, ischio-jambiers et mollets.", days: [LO_A, LO_B] },
  push: { title: "Push", summary: "Les muscles qui poussent : pectoraux, épaules, triceps.", days: [PUSH] },
  pull: { title: "Pull", summary: "Les muscles qui tirent : dos, arrière d’épaules, biceps.", days: [PULL] },
  legs: { title: "Legs", summary: "Jambes et fessiers.", days: [LEGS] },
  ppl: { title: "Push Pull Legs", summary: "Une séance poussée, une séance tirage, une séance jambes.", days: [PUSH, PULL, LEGS] },
  core: { title: "Abdominaux et gainage", summary: "Toute la sangle abdominale : gainage, flexion, rotation.", days: [CORE_D] },
  "chest-triceps": { title: "Pectoraux et triceps", summary: "Poussées horizontales et triceps.", days: [{ name: "Pectoraux et triceps", slots: ["push", "push", ["fly", "push"], "triceps", "triceps", "core-front"] }] },
  "back-biceps": { title: "Dos et biceps", summary: "Tirages et biceps.", days: [{ name: "Dos et biceps", slots: [["vpull", "pull"], "pull", "shoulder-health", "curl", "curl", "core-front"] }] },
  "shoulders-arms": { title: "Épaules et bras", summary: "Épaules, biceps et triceps.", days: [{ name: "Épaules et bras", slots: ["vpush", "shoulder-iso", "shoulder-health", "curl", "triceps", ["curl", "grip"]] }] },
  "legs-glutes": { title: "Jambes et fessiers", summary: "Quadriceps, fessiers et ischio-jambiers.", days: [{ name: "Jambes et fessiers", slots: ["squat", "bridge", "lunge", "hip-iso", ["hinge", "bridge"], "calf"] }, LO_B] },
  cardio: { title: "Cardio", summary: "Endurance cardio-respiratoire à intensité contrôlée.", days: [{ name: "Cardio", slots: [["cardio-machine", "cardio"], "cardio", "core-dyn", "cardio", ["squat", "lunge"]] }], circuit: true },
  calisthenics: { title: "Callisthénie", summary: "Progressions au poids du corps vers des variantes avancées.", days: [{ name: "Callisthénie A", slots: [["vpull", "pull"], "push", "squat", "core-front", "vpush"] }, { name: "Callisthénie B", slots: ["pull", "push", "lunge", "core-flex", "core-front"] }], prefer: ["bar", "parallettes", "dip-bars"] },
  mobility: { title: "Mobilité", summary: "Mobilité articulaire et étirements, sans charge.", days: [{ name: "Mobilité", slots: ["mobility", "mobility", "stretch", "mobility", "stretch", "breathing"] }] },
  hiit: { title: "HIIT", summary: "Circuits courts et intenses, avec des pauses courtes.", days: [{ name: "HIIT", slots: ["cardio", "squat", "push", "core-dyn", "lunge", "cardio"] }], circuit: true },
  "beginner-bw": { title: "Débutant sans matériel", summary: "Les mouvements de base, au poids du corps.", days: [{ name: "Séance A", slots: ["squat", "push", "bridge", "core-front", "pull"] }, { name: "Séance B", slots: ["lunge", "push", "hip-iso", "core-dyn", "pull"] }], levelCap: 1 },
  dumbbells: { title: "Programme avec haltères", summary: "Full body construit autour de tes haltères.", days: [FB_A, FB_B, FB_C], requires: [["dumbbells", "dumbbells-light"]], prefer: ["dumbbells", "dumbbells-light"] },
  bands: { title: "Programme avec élastiques", summary: "Full body construit autour de tes élastiques.", days: [FB_A, FB_B], requires: [["band", "miniband"]], prefer: ["band", "miniband"] },
  "pullup-bar": { title: "Programme avec barre de traction", summary: "Tractions et gainage suspendu au centre de chaque séance.", days: [{ name: "Barre A", slots: ["vpull", "push", "squat", "core-flex", "pull"] }, { name: "Barre B", slots: ["vpull", "vpush", "lunge", "core-front", "grip"] }], requires: [["bar"]], prefer: ["bar"] },
  "low-impact": { title: "Faible impact", summary: "Aucun saut, des mouvements contrôlés et doux pour les articulations.", days: [FB_A, FB_B], jumps: false },
  comeback: { title: "Reprise progressive", summary: "Un volume réduit et des récupérations longues pour reprendre en douceur.", days: [FB_A, FB_B], jumps: false, levelCap: 1 },
};

/** Types that make sense with the declared equipment. */
export function availableTypes(equipment: readonly EquipmentId[]): ProgramType[] {
  const owned = normalizeEquipment(equipment);
  return (Object.keys(PROGRAM_TYPES) as ProgramType[]).filter((t) => (PROGRAM_TYPES[t].requires ?? []).every((any) => any.some((x) => owned.includes(x))));
}

export function autoType(p: Profile): ProgramType {
  const owned = normalizeEquipment(p.equipment);
  const gear = owned.some((e) => !["none", "mat", "wall", "chair", "sofa", "table", "towel", "stairs", "stable-step"].includes(e));
  if (p.goal === "debuter") return gear || p.level >= 2 ? "fullbody" : "beginner-bw";
  const legacy: Partial<Record<Goal, ProgramType>> = { haut: "upper", bas: "lower", fullbody: "fullbody", pompes: "chest-triceps" };
  if (legacy[p.goal]) return legacy[p.goal]!;
  if (p.goal === "mobilite") return "mobility";
  if (p.goal === "calisthenics") return owned.includes("bar") ? "pullup-bar" : "calisthenics";
  if (p.goal === "endurance") return p.days >= 4 ? "cardio" : "fullbody";
  if (p.goal === "remise" && (p.experience === "none" || p.level === 1) && p.jumps === false) return "comeback";
  if (p.goal === "remise" || p.goal === "entretien" || p.goal === "technique") return "fullbody";
  // muscle / force / renforcement / performance
  if (p.days >= 5) return "ppl";
  if (p.days === 4) return "upper";
  return "fullbody";
}

/** Sequence of day templates for the week (4-day splits alternate upper / lower). */
function weekDays(type: ProgramType, days: number): Day[] {
  if (type === "upper" && days >= 3) return Array.from({ length: days }, (_, i) => [UP_A, LO_A, UP_B, LO_B][i % 4]);
  const list = PROGRAM_TYPES[type].days;
  return Array.from({ length: days }, (_, i) => list[i % list.length]);
}

const GOAL_TAG: Record<Goal, CatalogExercise["goals"][number]> = {
  muscle: "muscle", renforcement: "remise", endurance: "endurance", mobilite: "mobilite", remise: "remise", force: "force", technique: "technique",
  entretien: "remise", calisthenics: "callisthenie", performance: "force", debuter: "remise", haut: "muscle", bas: "muscle", fullbody: "remise", pompes: "callisthenie",
};

interface Ctx { p: Profile; type: ProgramType; c: Constraints; prefer: EquipmentId[] }

const PLAIN: EquipmentId[] = ["none", "mat", "wall", "chair", "sofa", "table"];
function gearOf(e: CatalogExercise) { return reqIds(e.equipment).filter((x) => !PLAIN.includes(x)); }

function score(e: CatalogExercise, ctx: Ctx, rot: number) {
  const { p } = ctx;
  const lvl = ctx.c.maxLevel ?? p.level;
  let s = 0;
  const gear = gearOf(e);
  if (ctx.prefer.length && gear.some((g) => ctx.prefer.includes(g))) s += 4;
  if (p.preference === "equipment" && gear.length) s += 2;
  if (p.preference === "bodyweight" && !gear.length) s += 2;
  if (p.priorities?.some((c) => e.categories.includes(c))) s += 1.5;
  s += e.level === lvl ? 2 : e.level === lvl - 1 ? 1 : 0;
  if (e.goals.includes(GOAL_TAG[p.goal])) s += 1;
  if (e.ai === "available") s += 0.5;
  // deterministic variety across days
  s += ((e.id.length * 7 + rot * 13) % 10) / 20;
  return s;
}

function pick(slot: Slot, ctx: Ctx, used: Set<string>, usedFamilies: Set<string>, rot: number): CatalogExercise | undefined {
  for (const move of Array.isArray(slot) ? slot : [slot]) {
    const pool = CATALOG.filter((e) => e.move === move && allowed(e, ctx.c) && !used.has(e.id));
    if (!pool.length) continue;
    const val = (e: CatalogExercise) => score(e, ctx, rot) - (usedFamilies.has(e.family) ? 3 : 0);
    pool.sort((a, b) => val(b) - val(a));
    return pool[0];
  }
  return undefined;
}

/* ---------------------------------------------------------------- prescription */

function fromBaseline(ex: CatalogExercise, b?: Baseline): number | null {
  if (!b) return null;
  const pct = (n: number, f: number, min: number) => Math.max(min, Math.round(n * f));
  if (ex.id === b.pushupVariant) return pct(b.pushups, 0.6, 3);
  if (ex.id === "pushup" && b.pushupVariant !== "pushup") return null;
  if (ex.id === "knee-pushup" && b.pushupVariant === "pushup") return pct(b.pushups, 1, 6);
  if (ex.id === "squat") return pct(b.squats60, 0.4, 6);
  if (ex.id === "plank") return pct(b.plank, 0.6, 15);
  if (ex.id === "wall-sit") return pct(b.wallSit, 0.6, 15);
  return null;
}

const ISOLATION: Move[] = ["curl", "shoulder-iso", "triceps", "fly", "shoulder-health", "grip"];

/** Suggested load from the user's declared weights, conservative on purpose. */
export function suggestLoad(ex: CatalogExercise, p: Pick<Profile, "equipment" | "equipmentDetails" | "level">): string | undefined {
  if (!ex.loaded) return undefined;
  const d = p.equipmentDetails ?? {};
  const ids = reqIds(ex.equipment);
  const owned = new Set(p.equipment);
  const iso = ISOLATION.includes(ex.move);
  const pickFrom = (w: number[] | undefined) => {
    if (!w?.length) return undefined;
    const s = [...w].sort((a, b) => a - b);
    const idx = iso ? (p.level === 1 ? 0 : Math.min(1, s.length - 1)) : Math.min(s.length - 1, Math.floor((s.length - 1) * (p.level === 1 ? 0.34 : p.level === 2 ? 0.5 : 0.67)));
    return s[idx];
  };
  if ((ids.includes("dumbbells") || ids.includes("dumbbells-light")) && (owned.has("dumbbells") || owned.has("dumbbells-light"))) {
    const kg = pickFrom(d.dumbbellKg);
    if (kg) return `${kg} kg${d.dumbbellCount === 1 && !ex.perSide ? " (un seul haltère : un bras après l’autre)" : ""}`;
  }
  if (ids.includes("kettlebell") && owned.has("kettlebell")) { const kg = pickFrom(d.kettlebellKg); if (kg) return `${kg} kg`; }
  if ((ids.includes("band") || ids.includes("miniband")) && d.bandLevels?.length) {
    const order: BandLevel[] = ["light", "medium", "heavy"];
    const have = order.filter((b) => d.bandLevels!.includes(b));
    const b = iso ? have[0] : have[Math.min(have.length - 1, p.level - 1)];
    return `élastique ${BAND_LABEL[b].toLowerCase()}`;
  }
  if (ids.includes("backpack") && owned.has("backpack") && d.backpackKg) return `jusqu’à ${Math.min(d.backpackKg, p.level === 1 ? 5 : p.level === 2 ? 8 : 12)} kg dans le sac`;
  return undefined;
}

function goalShape(goal: Goal) {
  switch (goal) {
    case "force": case "performance": return { reps: 0.7, secs: 1, sets: 4, rest: 1.6, loadedReps: [6, 5, 5] };
    case "muscle": case "haut": case "bas": return { reps: 1, secs: 1, sets: 3, rest: 1.2, loadedReps: [12, 10, 8] };
    case "endurance": return { reps: 1.35, secs: 1.25, sets: 3, rest: 0.6, loadedReps: [15, 15, 12] };
    case "technique": return { reps: 0.8, secs: 1, sets: 3, rest: 1, loadedReps: [10, 8, 8] };
    default: return { reps: 1, secs: 1, sets: 3, rest: 1, loadedReps: [12, 12, 10] };
  }
}

function prescribe(ex: CatalogExercise, p: Profile, week: number, type: ProgramType, circuit: boolean): Prescription {
  const lvl = Math.min(p.level, PROGRAM_TYPES[type].levelCap ?? 3) as Level;
  const g = goalShape(p.goal);
  const w = Math.min(week, 3) - 1; // week 4 = consolidation
  const notes: string[] = [];
  const load = suggestLoad(ex, { ...p, level: lvl });
  if (circuit && ex.move !== "cardio-machine") {
    const work = [30, 40, 45][lvl - 1] + w * 5;
    return { exerciseId: ex.id, sets: 3, target: work, unit: "seconds", rest: [30, 25, 20][lvl - 1], phase: "main", note: "Circuit : enchaîne à rythme maîtrisé, puis récupère avant le tour suivant.", load };
  }
  const baseline = fromBaseline(ex, p.baseline);
  let target: number;
  if (ex.unit === "seconds") {
    const machine = ex.move === "cardio-machine";
    target = Math.round(((baseline ?? ex.base[lvl - 1]) * (machine ? 1 : g.secs) + w * (machine ? 120 : 5)) / 5) * 5;
  } else if (ex.loaded && baseline === null) {
    target = g.loadedReps[lvl - 1] + (p.goal !== "force" ? w : 0);
  } else {
    target = Math.max(3, Math.round((baseline ?? ex.base[lvl - 1]) * (baseline !== null ? 1 : g.reps)) + w * (lvl === 1 ? 1 : 2));
  }
  let sets = ex.move === "cardio-machine" ? 1 : g.sets;
  if (type === "comeback") sets = 2;
  if (p.minutes <= 15) sets = Math.min(sets, 2);
  if (week >= 3 && p.minutes >= 40 && sets < 4 && ex.move !== "cardio-machine" && type !== "comeback") sets++;
  let rest = Math.max(15, Math.round((ex.rest * g.rest) / 15) * 15);
  if (type === "comeback") rest += 30;
  if (baseline !== null) notes.push("Objectif calculé d’après ton bilan de départ.");
  if (ex.perSide) notes.push("Répétitions par côté.");
  if (ex.loaded) notes.push("Garde 2 à 3 répétitions en réserve : pas d’échec.");
  return { exerciseId: ex.id, sets, target, unit: ex.unit, rest, phase: "main", load, note: notes.join(" ") || undefined };
}

/* ---------------------------------------------------------------- warm-up / cool-down */

const STRETCH_FOR: Partial<Record<Category, string[]>> = {
  jambes: ["quad-stretch", "hip-flexor-stretch"], fessiers: ["glute-stretch", "hamstring-stretch"], mollets: ["calf-stretch"],
  pectoraux: ["chest-stretch"], dos: ["child-pose", "back-stretch"], epaules: ["chest-stretch"], triceps: ["triceps-stretch"],
  biceps: ["chest-stretch"], abdos: ["cobra-stretch"], cardio: ["calf-stretch", "quad-stretch"],
};

function warmup(main: CatalogExercise[], ctx: Ctx): Prescription[] {
  const lower = main.some((e) => e.categories.some((c) => ["jambes", "fessiers", "mollets", "cardio"].includes(c)));
  const upper = main.some((e) => e.categories.some((c) => ["pectoraux", "dos", "epaules", "biceps", "triceps"].includes(c)));
  const ids = [ctx.c.jumps === false || ctx.p.level === 1 ? "march-in-place" : "jumping-jack", "march-in-place"];
  if (lower) ids.push("hip-mobility", "ankle-mobility");
  if (upper) ids.push("shoulder-mobility", "thoracic-mobility");
  if (!lower && !upper) ids.push("cat-cow", "hip-mobility");
  return [...new Set(ids)]
    .map((id) => getExercise(id))
    .filter((e): e is CatalogExercise => !!e && allowed(e, ctx.c))
    .filter((e, i, arr) => !(e.id === "march-in-place" && arr.some((x) => x.id === "jumping-jack")))
    .slice(0, 3)
    .map((e) => ({ exerciseId: e.id, sets: 1, target: e.move === "cardio" ? 45 : 30, unit: "seconds" as const, rest: 10, phase: "warmup" as const, note: "Échauffement : intensité légère." }));
}

function cooldown(main: CatalogExercise[], ctx: Ctx): Prescription[] {
  const cats = [...new Set(main.flatMap((e) => e.categories))];
  const ids = [...new Set(cats.flatMap((c) => STRETCH_FOR[c] ?? []))].slice(0, ctx.p.minutes >= 30 ? 3 : 2);
  if (ctx.p.minutes >= 30) ids.push("recovery-breathing");
  return ids
    .map((id) => getExercise(id))
    .filter((e): e is CatalogExercise => !!e && allowed(e, ctx.c))
    .map((e) => ({ exerciseId: e.id, sets: 1, target: e.id === "recovery-breathing" ? 60 : 30, unit: "seconds" as const, rest: 0, phase: "cooldown" as const, note: e.perSide ? "Par côté. Retour au calme." : "Retour au calme." }));
}

/** Estimated duration (minutes), including rests and per-side work. */
export function estimate(items: Prescription[]): number {
  let s = 0;
  for (const p of items) {
    const side = getExercise(p.exerciseId)?.perSide ? 2 : 1;
    const work = p.unit === "reps" ? Math.max(p.target, 8) * 3 * side : p.target * (p.phase === "main" ? 1 : side);
    s += p.sets * work + Math.max(0, p.sets - 1) * p.rest + (p.phase === "main" ? p.rest : 10);
  }
  return Math.max(1, Math.round(s / 60));
}

const FOCUS: Record<Category, string> = { jambes: "Jambes", fessiers: "Fessiers", mollets: "Mollets", pectoraux: "Pectoraux", dos: "Dos", epaules: "Épaules", biceps: "Bras", triceps: "Bras", abdos: "Gainage", cardio: "Cardio", mobilite: "Mobilité" };

export function generateProgram(profile: Profile): Program {
  const p: Profile = { ...profile, equipment: normalizeEquipment(profile.equipment), days: Math.max(1, Math.min(6, Math.round(profile.days || 3))), minutes: profile.minutes || 25 };
  let type: ProgramType = p.programType && p.programType !== "auto" ? p.programType : autoType(p);
  if (!availableTypes(p.equipment).includes(type)) type = "fullbody";
  const def = PROGRAM_TYPES[type];
  const c: Constraints = { equipment: p.equipment, jumps: def.jumps === false ? false : p.jumps, limitations: p.limitations, maxLevel: Math.min(p.level, def.levelCap ?? 3) as Level };
  const ctx: Ctx = { p, type, c, prefer: def.prefer ?? (p.preference === "equipment" ? p.equipment.filter((e) => !PLAIN.includes(e)) : []) };
  const days = weekDays(type, p.days);
  const themes = ["Prise en main", "Volume", "Intensité", "Consolidation et test"];
  const budget = p.minutes + 3;

  const weeks: Week[] = [1, 2, 3, 4].map((wk) => {
    const sessions: Session[] = days.map((day, d) => {
      const used = new Set<string>();
      const families = new Set<string>();
      const main: CatalogExercise[] = [];
      day.slots.forEach((slot, k) => {
        const ex = pick(slot, ctx, used, families, d * 3 + k);
        if (ex) { used.add(ex.id); families.add(ex.family); main.push(ex); }
      });
      const circuit = !!def.circuit;
      let mainItems = main.map((ex) => prescribe(ex, p, wk, type, circuit));
      const build = () => [...warmup(main, ctx), ...mainItems, ...cooldown(main, ctx)];
      let items = build();
      // fit the time budget: drop main exercises (keep 3), then sets, then down to 2 exercises
      while (estimate(items) > budget && mainItems.length > 3) { mainItems = mainItems.slice(0, -1); main.pop(); items = build(); }
      while (estimate(items) > budget && mainItems.some((i) => i.sets > 2)) { mainItems = mainItems.map((i) => (i.sets > 2 ? { ...i, sets: i.sets - 1 } : i)); items = build(); }
      while (estimate(items) > budget && mainItems.length > 2) { mainItems = mainItems.slice(0, -1); main.pop(); items = build(); }
      if (wk === 4 && d === days.length - 1 && !circuit && type !== "mobility") {
        const test = ["pushup", "knee-pushup", "incline-pushup", "squat"].map((id) => getExercise(id)!).find((e) => allowed(e, c) && main.some((m) => m.move === e.move));
        if (test) items.splice(items.findIndex((i) => i.phase === "main"), 0, { exerciseId: test.id, sets: 1, target: 0, unit: "reps", rest: 120, phase: "main", note: "Test : un maximum de répétitions propres, sans aller jusqu’à la douleur. Note ton résultat pour mesurer ta progression." });
      }
      const focus = [...new Set(main.map((e) => FOCUS[e.categories[0]]))].slice(0, 3).join(" · ");
      return { id: `w${wk}s${d + 1}`, title: `Séance ${String.fromCharCode(65 + d)} · ${day.name}`, focus, items, estMinutes: estimate(items) };
    });
    return { index: wk, theme: themes[wk - 1], sessions };
  });

  const meta = GOALS[p.goal];
  return { id: `p_${Date.now().toString(36)}`, title: def.title === meta.title ? def.title : `${def.title} · ${meta.title}`, summary: `${def.summary} ${meta.summary}`, profile: p, weeks, createdAt: new Date().toISOString(), type };
}

/** Exercises of a programme that the declared equipment no longer allows (after an equipment change). */
export function unavailableIn(program: Program, equipment: readonly EquipmentId[]) {
  const ids = new Set(program.weeks.flatMap((w) => w.sessions.flatMap((s) => s.items.map((i) => i.exerciseId))));
  return [...ids].filter((id) => { const e = getExercise(id); return e && !isAvailable(e, equipment); });
}
