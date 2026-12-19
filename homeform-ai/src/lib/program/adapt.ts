/**
 * Adapts a planned target to what the user ACTUALLY logged (no estimate, no invented data):
 * - all sets reached on the last 2 sessions with this exercise  -> small step up
 * - under 75 % of the target on the last 2 sessions             -> step down + easier variant suggested
 * Otherwise the planned target is kept.
 */
import type { Prescription } from "./generate.ts";

export interface LoggedSet { target: number; done: number }
export interface LoggedItem { exerciseId: string; unit: "reps" | "seconds"; sets: LoggedSet[] }
export interface LoggedSession { createdAt: string; items: LoggedItem[] }

export interface Adapted { target: number; change: "up" | "down" | "same"; reason?: string; suggestEasier: boolean }

export function historyFor(exerciseId: string, logs: readonly LoggedSession[]) {
  return [...logs]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((l) => l.items.find((i) => i.exerciseId === exerciseId && i.sets.length))
    .filter((x): x is LoggedItem => !!x && x.sets.every((s) => s.target > 0));
}

export function adaptTarget(p: Pick<Prescription, "exerciseId" | "target" | "unit">, logs: readonly LoggedSession[]): Adapted {
  if (p.target === 0) return { target: 0, change: "same", suggestEasier: false }; // max test
  const last = historyFor(p.exerciseId, logs).slice(0, 2);
  if (last.length < 2) return { target: p.target, change: "same", suggestEasier: false };
  const success = last.every((it) => it.sets.every((s) => s.done >= s.target));
  const ratio = (it: LoggedItem) => it.sets.reduce((a, s) => a + s.done, 0) / Math.max(1, it.sets.reduce((a, s) => a + s.target, 0));
  const struggling = last.every((it) => ratio(it) < 0.75);
  const lastTarget = last[0].sets[0].target;
  if (success) {
    const step = p.unit === "reps" ? (lastTarget >= 12 ? 2 : 1) : 5;
    const target = Math.max(p.target, lastTarget + step);
    return target > p.target ? { target, change: "up", reason: "Toutes tes séries réussies lors des 2 dernières séances : objectif légèrement augmenté.", suggestEasier: false } : { target: p.target, change: "same", suggestEasier: false };
  }
  if (struggling) {
    const avgDone = last[0].sets.reduce((a, s) => a + s.done, 0) / last[0].sets.length;
    const target = Math.max(p.unit === "reps" ? 3 : 10, Math.min(p.target, Math.round(avgDone)));
    return { target, change: target < p.target ? "down" : "same", reason: "Moins de 75 % de l’objectif lors des 2 dernières séances : objectif ajusté. La variante plus facile est conseillée.", suggestEasier: true };
  }
  return { target: p.target, change: "same", suggestEasier: false };
}
