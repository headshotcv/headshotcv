"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { AccountData } from "@/lib/store/types";
import { schedule, WEEKDAY_SHORT } from "@/lib/program/schedule";
import { getExercise } from "@/lib/catalog";
import { PROGRAM_TYPES } from "@/lib/program/generate";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { PoseVideo } from "@/components/media/PoseVideo";
import { fmtTarget } from "@/components/program/ProgramTimeline";
import { CoachBubble } from "@/components/coach/CoachVoice";
import { Emo, GlowCard, Ring } from "@/components/ui/fx";
import { COACH } from "@/lib/voice";
import { cn } from "@/lib/cn";

const TABS = [
  ["guided", "🧭", "Séances guidées", "Échauffement, séries, chrono et récupération, pas à pas."],
  ["dashboard", "📊", "Tableau de bord", "Calendrier, régularité, records et progression."],
  ["video", "🎥", "Analyse vidéo", "Répétitions et angles mesurés dans ton navigateur."],
  ["coach", "🗣️", "Coach", "Messages et voix facultative pendant l’effort."],
] as const;
type Tab = (typeof TABS)[number][0];

/** Interactive previews built from the user's REAL programme (no invented figures or testimonials). */
export function ValueShowcase({ data }: { data: AccountData }) {
  const [tab, setTab] = useState<Tab>("guided");
  const p = data.program;
  const s1 = p?.weeks[0].sessions[0];
  const main = s1?.items.filter((i) => (i.phase ?? "main") === "main") ?? [];
  const first = main[0];
  const ex = first ? getExercise(first.exerciseId) : undefined;
  const week = useMemo(() => schedule(data, new Date(), 7), [data]);

  return (
    <section className="mt-10" aria-label="Ce que tu débloques">
      <div role="tablist" aria-label="Fonctionnalités" className="no-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0">
        {TABS.map(([id, e, t, d]) => (
          <button key={id} role="tab" aria-selected={tab === id} aria-controls={`panel-${id}`} id={`tab-${id}`} onClick={() => setTab(id)}
            className={cn("focus-ring group relative min-w-[200px] overflow-hidden rounded-[20px] border p-4 text-left transition-[border,background] duration-300 sm:min-w-0", tab === id ? "border-volt bg-volt/[0.07]" : "border-line bg-ink-2/60 hover:border-bone/30")}>
            <Emo className="text-2xl transition-transform duration-300 group-hover:scale-110">{e}</Emo>
            <p className="mt-2 font-semibold">{t}</p>
            <p className="mt-1 text-sm text-bone/60">{d}</p>
            {tab === id && <motion.span layoutId="tab-underline" className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-volt" />}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <AnimatePresence mode="wait">
          <motion.div key={tab} id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            {tab === "guided" && (
              <GlowCard className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1.2fr_1fr]">
                <ExerciseDemo demo={ex?.demo} className="aspect-video rounded-[20px] border border-line" label={ex?.name ?? "Exercice"} />
                <div className="flex flex-col justify-center">
                  <p className="eyebrow !text-volt">{s1 ? `Ta séance 1 · ${s1.title}` : "Aperçu de séance"}</p>
                  <h3 className="display mt-2 text-4xl">{ex?.name ?? "Squat"}</h3>
                  {first && <p className="mt-1 font-mono text-sm text-volt">Série 1/{first.sets} · objectif {fmtTarget(first)}</p>}
                  <div className="mt-6 flex items-center gap-5">
                    <Ring value={0.66} size={96} label="Exemple de chrono de récupération"><span className="display text-3xl tabular">{first ? Math.round(first.rest * 0.66) : 40}</span><span className="text-[10px] text-mute">repos</span></Ring>
                    <CoachBubble text={COACH.rest} speakIt={false} />
                  </div>
                  <p className="mt-4 text-xs text-mute">Aperçu de l’interface avec ta vraie première séance.</p>
                </div>
              </GlowCard>
            )}
            {tab === "dashboard" && (
              <GlowCard className="grid gap-4 p-5 sm:p-8 lg:grid-cols-3">
                <div className="rounded-2xl border border-line p-4 lg:col-span-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Cette semaine</p>
                  <div className="mt-3 grid grid-cols-7 gap-1.5">
                    {week.map((d) => (
                      <div key={d.key} className={cn("flex min-h-20 min-w-0 flex-col rounded-xl border p-1.5", d.planned ? "border-volt/50 bg-volt/[0.07]" : "border-line", d.isToday && "ring-2 ring-volt/60")}>
                        <span className="font-mono text-[10px] text-mute">{WEEKDAY_SHORT[d.weekday]}</span>
                        <span className="font-bold tabular">{d.date.getDate()}</span>
                        <span className={cn("mt-auto truncate text-[10px]", d.planned ? "text-volt" : "text-mute")}>{d.planned ? d.planned.session.title : "repos"}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col items-center justify-center rounded-2xl border border-line p-4 text-center">
                  <Ring value={0} size={110} label="Objectif hebdomadaire"><span className="display text-3xl tabular">0<span className="text-bone/40">/{p?.profile.days ?? 3}</span></span></Ring>
                  <p className="mt-3 text-sm text-bone/70">Objectif de la semaine</p>
                </div>
                <div className="rounded-2xl border border-dashed border-line p-4 text-sm text-bone/65 lg:col-span-3">
                  <Emo>📈</Emo> Tes courbes de progression, ton historique et tes récompenses se remplissent dès ta première séance enregistrée : uniquement avec tes vraies données.
                </div>
              </GlowCard>
            )}
            {tab === "video" && (
              <GlowCard className="grid gap-6 p-5 sm:p-8 lg:grid-cols-[1.3fr_1fr]">
                <div className="relative aspect-video overflow-hidden rounded-[20px] border border-line">
                  <PoseVideo clip="loftSquats" className="absolute inset-0" />
                  <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-volt backdrop-blur">Démonstration · vidéo d’exemple</span>
                </div>
                <div className="flex flex-col justify-center">
                  <h3 className="display text-4xl">Ta technique, mesurée</h3>
                  <ul className="mt-4 space-y-2 text-sm text-bone/80">
                    <li className="flex gap-2"><Emo>✅</Emo> Comptage des répétitions et angles articulaires</li>
                    <li className="flex gap-2"><Emo>🔒</Emo> Analyse sur ton appareil, vidéo non envoyée</li>
                    <li className="flex gap-2"><Emo>🧪</Emo> Squat et pompes validés, 56 autres mouvements en analyse expérimentale</li>
                  </ul>
                </div>
              </GlowCard>
            )}
            {tab === "coach" && (
              <GlowCard className="space-y-4 p-5 sm:p-8">
                <CoachBubble text={COACH.ready} speakIt={false} />
                <CoachBubble text={COACH.firstDone} speakIt={false} className="sm:ml-12" />
                <CoachBubble text={COACH.rest} speakIt={false} className="sm:ml-24" />
                <p className="text-xs text-mute">Exemples de messages réellement prononcés pendant les séances guidées (voix de synthèse de ton appareil, facultative). Le coach IA conversationnel répond aussi à tes questions sur {p ? PROGRAM_TYPES[p.type ?? "fullbody"].title.toLowerCase() : "ton programme"}.</p>
              </GlowCard>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-6 text-center"><a href="#offre" className="focus-ring inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm hover:border-volt hover:text-volt">Voir les offres <span aria-hidden>↓</span></a></div>
    </section>
  );
}
