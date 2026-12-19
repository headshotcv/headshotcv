"use client";
import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { getDraftProfile } from "@/lib/store/draft";
import { GOALS, PROGRAM_TYPES, generateProgram, type Profile } from "@/lib/program/generate";
import { getExercise } from "@/lib/catalog";
import { PoseVideo } from "@/components/media/PoseVideo";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { WeekCalendar } from "@/components/funnel/visuals";
import { fmtTarget } from "@/components/program/ProgramTimeline";
import { Emo } from "@/components/ui/fx";

function useDraft() {
  const [p, setP] = useState<Profile | null | undefined>(undefined);
  useEffect(() => { setP(getDraftProfile()); }, []);
  const program = useMemo(() => (p ? generateProgram(p) : null), [p]);
  return { profile: p, program };
}

export function AuthHeading({ kind, title, subtitle }: { kind: "signup" | "signin"; title: string; subtitle: string }) {
  const { profile } = useDraft();
  const ready = kind === "signup" && !!profile;
  return (
    <div className="mb-7">
      {ready && <p className="eyebrow mb-3 !text-volt">Étape 2 sur 3 · ton compte</p>}
      <motion.h1 key={String(ready)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="display text-5xl sm:text-6xl">
        {ready ? <>Ton programme est prêt. <Emo>💪</Emo></> : title}
      </motion.h1>
      <p className="mt-3 text-bone/70">{ready ? "Crée ton compte et commence ta transformation à ton rythme." : subtitle}</p>
    </div>
  );
}

/** Compact preview for small screens. */
export function ProgramPreviewStrip() {
  const { profile, program } = useDraft();
  if (!profile || !program) return null;
  const s1 = program.weeks[0].sessions[0];
  return (
    <div className="fx-card flex items-center gap-4 rounded-2xl p-3">
      <ExerciseDemo demo={getExercise(s1.items.find((i) => (i.phase ?? "main") === "main")?.exerciseId ?? "")?.demo} skeleton={false} className="h-16 w-20 shrink-0 rounded-xl" label="Aperçu" />
      <div className="min-w-0">
        <p className="truncate font-semibold">{PROGRAM_TYPES[program.type ?? "fullbody"].title}</p>
        <p className="text-sm text-bone/65">{profile.days} séances / semaine · ~{profile.minutes} min · {program.weeks.length} semaines</p>
      </div>
    </div>
  );
}

const fade = (d: number) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 0.6, ease: [0.16, 1, 0.3, 1] as const } });

export function ProgramPreviewPanel({ kind }: { kind: "signup" | "signin" }) {
  const { profile, program } = useDraft();
  const s1 = program?.weeks[0].sessions[0];
  const main = s1?.items.filter((i) => (i.phase ?? "main") === "main").slice(0, 3) ?? [];
  const sessions = program?.weeks.reduce((x, w) => x + w.sessions.length, 0) ?? 0;
  return (
    <aside className="relative hidden overflow-hidden lg:block" aria-label={program ? "Aperçu de ton programme" : "Aperçu"}>
      <PoseVideo clip={kind === "signup" ? "loftSquats" : "terracePushups"} objectPosition="60% 50%" showAngle={false} className="absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/55 to-ink/10" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-ink/40" />

      <div className="relative flex h-full flex-col justify-end gap-4 p-10 xl:p-14">
        {profile && program && s1 ? (
          <>
            <motion.div {...fade(0.1)} className="flex flex-wrap gap-2">
              <span className="rounded-full bg-volt px-3 py-1 text-sm font-semibold text-ink"><Emo>🎯</Emo> {GOALS[profile.goal].title}</span>
              <span className="rounded-full border border-bone/20 bg-ink/60 px-3 py-1 text-sm backdrop-blur"><Emo>🗓️</Emo> {profile.days} séances / semaine</span>
              <span className="rounded-full border border-bone/20 bg-ink/60 px-3 py-1 text-sm backdrop-blur"><Emo>⏱️</Emo> ~{profile.minutes} min</span>
            </motion.div>
            <motion.h2 {...fade(0.2)} className="display max-w-xl text-6xl xl:text-7xl">{PROGRAM_TYPES[program.type ?? "fullbody"].title}</motion.h2>
            <div className="grid max-w-2xl grid-cols-[1.25fr_1fr] gap-3">
              <motion.div {...fade(0.35)} className="rounded-[22px] border border-bone/15 bg-ink/70 p-4 backdrop-blur-xl">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-volt">Séance 1 · {s1.title}</p>
                <ul className="mt-3 space-y-2">
                  {main.map((it, i) => { const e = getExercise(it.exerciseId)!; return (
                    <li key={i} className="flex items-center gap-3">
                      <ExerciseDemo demo={e.demo} skeleton={false} className="h-11 w-14 shrink-0 rounded-lg" label={e.name} />
                      <span className="min-w-0"><span className="block truncate text-sm font-semibold">{e.name}</span><span className="font-mono text-[11px] text-mute">{it.sets} × {fmtTarget(it)}</span></span>
                    </li>
                  ); })}
                </ul>
              </motion.div>
              <motion.div {...fade(0.45)} className="flex flex-col justify-between rounded-[22px] border border-bone/15 bg-ink/70 p-4 backdrop-blur-xl">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Ton plan</p>
                <p className="display text-6xl tabular text-volt">{sessions}</p>
                <p className="text-sm text-bone/75">séances planifiées sur {program.weeks.length} semaines</p>
              </motion.div>
            </div>
            <motion.div {...fade(0.55)} className="max-w-2xl rounded-[22px] border border-bone/15 bg-ink/70 p-4 backdrop-blur-xl">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Ta semaine type</p>
              <WeekCalendar days={profile.days} labels={program.weeks[0].sessions.map((s) => s.focus.split(" · ")[0])} />
            </motion.div>
          </>
        ) : (
          <>
            <motion.p {...fade(0.1)} className="display max-w-lg text-6xl">Chaque répétition<br /><span className="text-volt">compte.</span></motion.p>
            <motion.ul {...fade(0.3)} className="grid max-w-xl grid-cols-3 gap-3 text-sm">
              {[["🎥", "Analyse vidéo dans ton navigateur"], ["🧩", "Programme adapté à ton matériel"], ["📈", "Suivi de tes vraies séances"]].map(([e, t]) => (
                <li key={t} className="rounded-2xl border border-bone/15 bg-ink/70 p-4 backdrop-blur-xl"><Emo className="text-2xl">{e}</Emo><p className="mt-2 text-bone/85">{t}</p></li>
              ))}
            </motion.ul>
          </>
        )}
      </div>
    </aside>
  );
}
