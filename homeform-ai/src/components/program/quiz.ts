import { CATEGORIES, EQUIPMENT, ZONES, type Category, type EquipmentId, type Zone } from "@/lib/catalog";
import { PROGRAM_TYPES, availableTypes, type Goal, type Level, type Profile, type ProgramType } from "@/lib/program/generate";

export type StepKey = "goal" | "level" | "experience" | "equipment" | "details" | "days" | "minutes" | "programType" | "priorities" | "preference" | "jumps" | "optional";

export const GOAL_OPTIONS: [Goal, string][] = [
  ["muscle", "Prise de muscle"], ["renforcement", "Renforcement musculaire"], ["endurance", "Améliorer mon endurance"], ["mobilite", "Améliorer ma mobilité"],
  ["remise", "Remise en forme"], ["force", "Développer ma force"], ["technique", "Améliorer ma technique"], ["entretien", "Entretien physique"],
  ["calisthenics", "Progresser en callisthénie"], ["performance", "Performances sportives"],
];
export const LEVEL_OPTIONS: [Level, string][] = [[1, "Débutant · je commence ou je reprends"], [2, "Intermédiaire · je m’entraîne régulièrement"], [3, "Avancé · plusieurs années, variantes difficiles"]];
export const EXPERIENCE_OPTIONS: [NonNullable<Profile["experience"]>, string][] = [["none", "Jamais fait de musculation"], ["lt6m", "Moins de 6 mois"], ["6-24m", "6 mois à 2 ans"], ["gt2y", "Plus de 2 ans"]];
export const DAYS_OPTIONS: [number, string][] = [2, 3, 4, 5, 6].map((d) => [d, `${d} séances`]);
export const MINUTES_OPTIONS: [number, string][] = [15, 20, 30, 45, 60].map((m) => [m, `${m} min`]);

export const PLAIN: EquipmentId[] = ["none", "mat", "wall", "chair", "sofa", "table", "towel", "stairs", "stable-step"];
export const HOME_EQUIPMENT = (Object.keys(EQUIPMENT) as EquipmentId[]).filter((k) => EQUIPMENT[k].group === "home");
export const GYM_EQUIPMENT = (Object.keys(EQUIPMENT) as EquipmentId[]).filter((k) => EQUIPMENT[k].group === "gym");
export const DUMBBELL_KG = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22.5, 25, 30];
export const KETTLEBELL_KG = [4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32];
export const ZONE_OPTIONS = Object.entries(ZONES) as [Zone, string][];
export const PRIORITY_OPTIONS = (Object.entries(CATEGORIES) as [Category, string][]).filter(([k]) => k !== "mobilite");

export const needsDetails = (eq: readonly EquipmentId[]) => eq.some((e) => ["dumbbells", "dumbbells-light", "kettlebell", "band", "miniband", "barbell", "backpack"].includes(e));
export const hasGear = (eq: readonly EquipmentId[]) => eq.some((e) => !PLAIN.includes(e));

export const TITLES: Record<StepKey, string> = {
  goal: "Quel est ton objectif principal ?", level: "Quel est ton niveau sportif ?", experience: "Ton expérience en musculation ?",
  equipment: "Quel matériel as-tu chez toi ?", details: "Précise ton matériel", days: "Combien de séances par semaine ?", minutes: "Combien de temps par séance ?",
  programType: "Quel type de programme ?", priorities: "Des groupes musculaires prioritaires ?", preference: "Tu préfères t’entraîner…",
  jumps: "Les exercices avec sauts, c’est possible ?", optional: "Pour finir (facultatif)",
};

/** Only the useful questions, in order. `short` = the 3-question version used before a video analysis. */
export function visibleSteps(p: Profile, short = false): StepKey[] {
  if (short) return ["goal", "level", "equipment"];
  const s: StepKey[] = ["goal", "level"];
  if (p.level <= 2) s.push("experience");
  s.push("equipment");
  if (needsDetails(p.equipment)) s.push("details");
  s.push("days", "minutes");
  if (p.goal !== "mobilite") s.push("programType", "priorities");
  if (hasGear(p.equipment) && p.goal !== "mobilite") s.push("preference");
  if (p.goal !== "mobilite") s.push("jumps");
  s.push("optional");
  return s;
}

export function programTypeOptions(eq: readonly EquipmentId[]): ["auto" | ProgramType, string][] {
  return [["auto", "Laisse-nous choisir (recommandé)"], ...availableTypes(eq).map((t) => [t, PROGRAM_TYPES[t].title] as [ProgramType, string])];
}

export const DEFAULT_PROFILE: Profile = { goal: "remise", level: 1, days: 3, minutes: 30, equipment: ["none"], jumps: true, preference: "mix", programType: "auto" };
