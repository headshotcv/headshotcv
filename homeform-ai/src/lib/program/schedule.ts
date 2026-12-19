import type { AccountData, WorkoutLog } from "@/lib/store/types";
import type { Session } from "./generate";

/** Spread n training days over the week (Mon = 0): no two hard days in a row when possible. */
export function trainingDays(n: number) {
  const plans: Record<number, number[]> = { 1: [2], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
  return plans[Math.max(1, Math.min(6, n))];
}

export interface DayPlan { date: Date; key: string; weekday: number; isToday: boolean; past: boolean; logs: WorkoutLog[]; planned: { weekIdx: number; session: Session; slug: string } | null }

const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/**
 * Calendar built from REAL data: past days show the logged sessions; upcoming training days
 * (from the user's weekly rhythm) receive the next programme sessions in order.
 */
export function schedule(d: AccountData, from: Date, days: number, now = new Date()): DayPlan[] {
  const p = d.program;
  const today = dayKey(now);
  const byDay = new Map<string, WorkoutLog[]>();
  for (const l of d.logs) { const k = dayKey(new Date(l.createdAt)); byDay.set(k, [...(byDay.get(k) ?? []), l]); }
  const rhythm = trainingDays(p?.profile.days ?? d.profile?.days ?? 3);
  const per = p?.profile.days ?? 3;
  let n = p ? d.logs.filter((l) => l.createdAt >= p.createdAt).length : 0;
  const out: DayPlan[] = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(from); date.setHours(12, 0, 0, 0); date.setDate(from.getDate() + i);
    const key = dayKey(date);
    const weekday = (date.getDay() + 6) % 7;
    const logs = byDay.get(key) ?? [];
    const past = key < today;
    let planned: DayPlan["planned"] = null;
    if (p && !past && !(key === today && logs.length) && rhythm.includes(weekday) && n < per * p.weeks.length) {
      const weekIdx = Math.min(p.weeks.length - 1, Math.floor(n / per));
      const session = p.weeks[weekIdx].sessions[n % per];
      if (session) planned = { weekIdx, session, slug: `${weekIdx}-${session.id}` };
      n++;
    }
    out.push({ date, key, weekday, isToday: key === today, past, logs, planned });
  }
  return out;
}

export const WEEKDAY_SHORT = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
