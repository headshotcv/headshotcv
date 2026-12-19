/**
 * Home equipment the user can declare. Ids "chair", "mat", "band", "dumbbells" and "bar" are kept
 * from the first version so that existing profiles stay valid without migration.
 */
export const EQUIPMENT = {
  // objets du quotidien
  none: { label: "Aucun matériel", group: "home" },
  mat: { label: "Tapis de sol", group: "home" },
  chair: { label: "Chaise stable", group: "home" },
  wall: { label: "Mur", group: "home" },
  table: { label: "Table solide adaptée à l’effort", group: "home" },
  stairs: { label: "Escalier", group: "home" },
  "stable-step": { label: "Marche stable", group: "home" },
  bottles: { label: "Bouteilles d’eau", group: "home" },
  backpack: { label: "Sac à dos lestable", group: "home" },
  towel: { label: "Serviette", group: "home" },
  ball: { label: "Ballon", group: "home" },
  sofa: { label: "Canapé stable", group: "home" },
  // matériel sportif
  "dumbbells-light": { label: "Haltères légers", group: "gym" },
  dumbbells: { label: "Haltères réglables", group: "gym" },
  barbell: { label: "Barre de musculation", group: "gym" },
  plates: { label: "Disques de musculation", group: "gym" },
  bar: { label: "Barre de traction", group: "gym" },
  band: { label: "Élastiques de résistance", group: "gym" },
  miniband: { label: "Mini-bandes élastiques", group: "gym" },
  bench: { label: "Banc de musculation", group: "gym" },
  parallettes: { label: "Barres parallèles", group: "gym" },
  "dip-bars": { label: "Barres de dips", group: "gym" },
  kettlebell: { label: "Kettlebell", group: "gym" },
  rope: { label: "Corde à sauter", group: "gym" },
  "ab-wheel": { label: "Roue abdominale", group: "gym" },
  "swiss-ball": { label: "Swiss ball", group: "gym" },
  "med-ball": { label: "Ballon lesté", group: "gym" },
  suspension: { label: "Sangles de suspension", group: "gym" },
  step: { label: "Step", group: "gym" },
  bike: { label: "Vélo d’appartement", group: "gym" },
  treadmill: { label: "Tapis de course", group: "gym" },
  rower: { label: "Rameur", group: "gym" },
} as const satisfies Record<string, { label: string; group: "home" | "gym" }>;

export type EquipmentId = keyof typeof EQUIPMENT;
export const EQUIPMENT_IDS = Object.keys(EQUIPMENT) as EquipmentId[];

/** A requirement: one id, or a list meaning "any of these". */
export type Req = EquipmentId | readonly EquipmentId[];

export type BandLevel = "light" | "medium" | "heavy";
export interface EquipmentDetails {
  /** available dumbbell loads in kg (per dumbbell) */
  dumbbellKg?: number[];
  /** 1 = a single dumbbell, 2 = a pair */
  dumbbellCount?: 1 | 2;
  kettlebellKg?: number[];
  /** total barbell + plates available, kg */
  barbellKg?: number;
  bandLevels?: BandLevel[];
  /** max load that can go in the backpack, kg */
  backpackKg?: number;
}

export const BAND_LABEL: Record<BandLevel, string> = { light: "Légère", medium: "Moyenne", heavy: "Forte" };

/** Items that are always available: the floor and body weight. */
const ALWAYS: EquipmentId[] = ["none"];

export function normalizeEquipment(list: readonly string[] | undefined): EquipmentId[] {
  const ok = new Set<EquipmentId>(ALWAYS);
  for (const e of list ?? []) if (e in EQUIPMENT) ok.add(e as EquipmentId);
  return [...ok];
}

export function meets(req: readonly Req[], owned: readonly EquipmentId[]): boolean {
  const has = new Set<EquipmentId>([...owned, ...ALWAYS]);
  return req.every((r) => (typeof r === "string" ? has.has(r as EquipmentId) : (r as readonly EquipmentId[]).some((x) => has.has(x))));
}

export function reqLabel(req: readonly Req[]): string {
  if (!req.length) return "Sans matériel";
  return req.map((r) => (typeof r === "string" ? EQUIPMENT[r as EquipmentId].label : (r as readonly EquipmentId[]).map((x) => EQUIPMENT[x].label).join(" ou "))).join(" + ");
}

/** Flattened list of every equipment id a requirement could use (for filters). */
export function reqIds(req: readonly Req[]): EquipmentId[] {
  return req.flatMap((r) => (typeof r === "string" ? [r as EquipmentId] : [...(r as readonly EquipmentId[])]));
}
