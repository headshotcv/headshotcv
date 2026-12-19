/** Motivation layer computed from real activity only (sessions, analyses, assessments, challenges). */
import type { AccountData } from "@/lib/store/types";

const DAY = 86400000;
export const TIERS = [
  { weeks: 1, name: "Lancé" },
  { weeks: 3, name: "Régulier" },
  { weeks: 6, name: "Solide" },
  { weeks: 12, name: "Inarrêtable" },
  { weeks: 26, name: "Pilier" },
] as const;

export const XP = { session: 100, set: 10, analysis: 50, assessment: 150, challenge: 30 };
const LEVEL_XP = 500;

export function weekStart(d: Date) { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }

export function computeXp(d: AccountData) {
  const sets = d.logs.reduce((s, l) => s + l.items.reduce((a, i) => a + i.sets.filter((x) => x.done > 0).length, 0), 0);
  const xp = d.logs.length * XP.session + sets * XP.set + d.analyses.filter((a) => a.status !== "rejected").length * XP.analysis + d.assessments.length * XP.assessment + d.challenges.length * XP.challenge;
  return { xp, level: Math.floor(xp / LEVEL_XP) + 1, into: xp % LEVEL_XP, next: LEVEL_XP };
}

/** Weekly commitment streak: consecutive weeks where the weekly goal was met. */
export function weeklyStreak(d: AccountData, now = new Date()) {
  const goal = d.profile?.days ?? 3;
  const counts = new Map<number, number>();
  for (const l of d.logs) { const k = weekStart(new Date(l.createdAt)).getTime(); counts.set(k, (counts.get(k) ?? 0) + 1); }
  const thisWeek = weekStart(now).getTime();
  const thisCount = counts.get(thisWeek) ?? 0;
  let current = 0;
  for (let w = thisWeek - 7 * DAY; (counts.get(w) ?? 0) >= goal; w -= 7 * DAY) current++;
  if (thisCount >= goal) current++;
  let best = 0, run = 0;
  const weeks = [...counts.keys()].sort((a, b) => a - b);
  if (weeks.length) for (let w = weeks[0]; w <= thisWeek; w += 7 * DAY) { if ((counts.get(w) ?? 0) >= goal) { run++; best = Math.max(best, run); } else run = 0; }
  const tier = [...TIERS].reverse().find((t) => current >= t.weeks) ?? null;
  const nextTier = TIERS.find((t) => t.weeks > current) ?? null;
  return { goal, thisCount, current, best: Math.max(best, current), tier, nextTier };
}

export const CHALLENGES = [
  { id: "plank-30", title: "30 s de planche", detail: "Position haute de pompe, corps aligné, 30 secondes d’affilée." },
  { id: "squat-20", title: "20 squats contrôlés", detail: "Descends en 2 secondes, remonte en 1. Pause si besoin." },
  { id: "pushup-incline-10", title: "10 pompes inclinées", detail: "Mains sur un support stable, corps gainé." },
  { id: "wallsit-40", title: "40 s de chaise contre le mur", detail: "Genoux au-dessus des chevilles, dos plaqué." },
  { id: "bridge-15", title: "15 ponts fessiers", detail: "Une seconde de pause en haut à chaque répétition." },
  { id: "analysis", title: "Analyse une série", detail: "Filme 3 à 10 squats ou pompes de profil et lance l’analyse." },
  { id: "mobility-5", title: "5 minutes de mobilité", detail: "Cercles de bras, fentes lentes, rotations du buste." },
] as const;

export function dailyChallenge(date = new Date()) {
  const key = date.toISOString().slice(0, 10);
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { date: key, ...CHALLENGES[h % CHALLENGES.length] };
}

/* ------------------------------------------------------------------ rewards & stats (real data only) */

export interface Badge { id: string; emoji: string; title: string; detail: string; earned: boolean; progress: number }

export function stats(d: AccountData) {
  const sets = d.logs.reduce((s, l) => s + l.items.reduce((a, i) => a + i.sets.filter((x) => x.done > 0).length, 0), 0);
  const reps = d.logs.reduce((s, l) => s + l.items.filter((i) => i.unit === "reps").reduce((a, i) => a + i.sets.reduce((b, x) => b + x.done, 0), 0), 0);
  const seconds = d.logs.reduce((s, l) => s + l.items.filter((i) => i.unit === "seconds").reduce((a, i) => a + i.sets.reduce((b, x) => b + x.done, 0), 0), 0);
  const minutes = d.logs.reduce((s, l) => s + (l.durationMin || 0), 0);
  const activeDays = new Set(d.logs.map((l) => l.createdAt.slice(0, 10))).size;
  return { sessions: d.logs.length, sets, reps, seconds, minutes, activeDays, analyses: d.analyses.filter((a) => a.status !== "rejected").length };
}

/** Sessions per week over the last `n` weeks (oldest first). */
export function weeklySessions(d: AccountData, n = 8, now = new Date()) {
  const start = weekStart(now).getTime();
  return Array.from({ length: n }, (_, k) => {
    const from = start - (n - 1 - k) * 7 * DAY, to = from + 7 * DAY;
    const count = d.logs.filter((l) => { const t = new Date(l.createdAt).getTime(); return t >= from && t < to; }).length;
    const date = new Date(from);
    return { label: `${date.getDate()}/${date.getMonth() + 1}`, value: count, hint: `Semaine du ${date.toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}` };
  });
}

export function badges(d: AccountData): Badge[] {
  const s = stats(d);
  const streak = weeklyStreak(d);
  const early = d.logs.some((l) => new Date(l.createdAt).getHours() < 8);
  const list: [string, string, string, string, number, number][] = [
    ["first", "🥇", "Première séance", "Termine ta première séance guidée.", s.sessions, 1],
    ["five", "🔥", "Lancé", "5 séances enregistrées.", s.sessions, 5],
    ["twenty", "🏅", "Assidu", "20 séances enregistrées.", s.sessions, 20],
    ["reps500", "💯", "500 répétitions", "Cumule 500 répétitions.", s.reps, 500],
    ["hour", "⏱️", "Une heure d’effort", "60 minutes d’entraînement au total.", s.minutes, 60],
    ["week", "📅", "Semaine parfaite", "Atteins ton objectif de séances sur une semaine.", streak.best, 1],
    ["month", "🗓️", "Un mois régulier", "4 semaines d’affilée à l’objectif.", streak.best, 4],
    ["analysis", "🎥", "Œil d’expert", "Réalise ta première analyse vidéo.", s.analyses, 1],
    ["assessment", "📋", "Point de départ", "Fais ton bilan de forme.", d.assessments.length, 1],
    ["challenge", "⚡", "Défi relevé", "Réussis 5 défis du jour.", d.challenges.length, 5],
    ["early", "🌅", "Lève-tôt", "Une séance avant 8 h.", early ? 1 : 0, 1],
  ];
  return list.map(([id, emoji, title, detail, v, target]) => ({ id, emoji, title, detail, earned: v >= target, progress: Math.min(1, v / target) }));
}

/** Personalised next steps, derived from the account's real state. */
export function recommendations(d: AccountData, base: string) {
  const out: { emoji: string; title: string; detail: string; href: string; cta: string }[] = [];
  const s = stats(d);
  if (!d.program) out.push({ emoji: "🧩", title: "Génère ton programme", detail: "Quelques questions pour un plan adapté à ton matériel et ton temps.", href: `${base}/programme`, cta: "Créer" });
  if (d.assessments.length === 0) out.push({ emoji: "📋", title: "Fais ton bilan de départ", detail: "4 tests, 10 minutes : tes objectifs seront calibrés sur ton niveau réel.", href: `${base}/bilan`, cta: "Commencer" });
  if (s.analyses === 0) out.push({ emoji: "🎥", title: "Analyse ta technique", detail: "Filme 3 à 10 squats ou pompes de profil : comptage et angles mesurés.", href: `${base}/analyser`, cta: "Analyser" });
  const lastImprove = d.analyses.find((a) => a.status !== "rejected")?.result.observations.find((o) => o.kind === "improve");
  if (lastImprove) out.push({ emoji: "🎯", title: `À travailler : ${lastImprove.title.toLowerCase()}`, detail: lastImprove.detail, href: `${base}/analyses/${d.analyses[0].id}`, cta: "Revoir" });
  const w = weeklyStreak(d);
  if (d.program && w.thisCount < w.goal) out.push({ emoji: "📅", title: `Encore ${w.goal - w.thisCount} séance${w.goal - w.thisCount > 1 ? "s" : ""} cette semaine`, detail: "Pour atteindre ton objectif hebdomadaire et prolonger ta série.", href: `${base}/entrainement`, cta: "S’entraîner" });
  if (!d.coachConsent) out.push({ emoji: "💬", title: "Pose une question au coach", detail: "Technique, récupération, adaptation : il connaît ton programme si tu l’autorises.", href: `${base}/coach`, cta: "Discuter" });
  return out.slice(0, 4);
}
