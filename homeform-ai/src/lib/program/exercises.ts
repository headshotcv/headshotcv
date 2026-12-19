/**
 * Compatibility layer: the exercise data now lives in the central catalogue (src/lib/catalog).
 * Older screens keep importing EXERCISES / byId / Exercise from here.
 */
import { CATALOG, getExercise, type CatalogExercise, type EquipmentId, type LegacyPattern } from "../catalog/index.ts";

export type Exercise = CatalogExercise;
export type Equipment = EquipmentId;
export type Pattern = LegacyPattern;
export const EXERCISES: Exercise[] = CATALOG;
export const byId = (id: string): Exercise | undefined => getExercise(id);
