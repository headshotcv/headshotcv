"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { AccountProvider, useAccount } from "@/lib/store/AccountProvider";
import { hasAccess } from "@/lib/store/types";
import { claimDraft } from "@/lib/store/claim";
import { getDraftProfile } from "@/lib/store/draft";
import { GOALS, PROGRAM_TYPES } from "@/lib/program/generate";
import { schedule, WEEKDAY_SHORT } from "@/lib/program/schedule";
import { CATEGORIES, getExercise } from "@/lib/catalog";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { PoseVideo } from "@/components/media/PoseVideo";
import { fmtTarget } from "@/components/program/ProgramTimeline";
import { CoachAvatar, CoachBubble, VoiceToggle } from "@/components/coach/CoachVoice";
import { Aurora, Emo, GlowCard, Magnetic } from "@/components/ui/fx";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { LocalModeBanner } from "@/components/app/LocalModeBanner";
import { PageSkeleton } from "@/components/app/Paywall";
import { MOTIVATION } from "@/components/funnel/questions";
import { track } from "@/lib/analytics";
import { COACH } from "@/lib/voice";
import { cn } from "@/lib/cn";

/** Volt burst played once on arrival (decorative, skipped with reduced motion). */
function Burst() {
  const reduce = useReducedMotion();
  const parts = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ a: (i / 26) * Math.PI * 2, d: 120 + ((i * 37) % 90), s: 6 + (i % 4) * 3, c: i % 3 })), []);
  if (reduce) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute left-1/2 top-24 z-0">
      {parts.map((p, i) => (
        <motion.span key={i} className={cn("absolute block rounded-full", p.c === 0 ? "bg-volt" : p.c === 1 ? "bg-bone" : "bg-[#3affc8]")} style={{ width: p.s, height: p.s }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }} animate={{ x: Math.cos(p.a) * p.d * 2, y: Math.sin(p.a) * p.d, opacity: 0, scale: 1 }} transition={{ duration: 1.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }} />
      ))}
    </div>
  );
}

const up = (d = 0) => ({ initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-40px" }, transition: { duration: 0.7, delay: d, ease: [0.16, 1, 0.3, 1] as const } });

function Inner() {
  const { user, data, loading, refresh } = useAccount();
  const [claimed, setClaimed] = useState(false);
  const once = useRef(false);

  // Attach the funnel answers after e-mail OR Google sign-up (the draft is still in this browser).
  useEffect(() => {
    if (loading || !user || once.current) return;
    once.current = true;
    (async () => {
      if (getDraftProfile() && !data.program) { await claimDraft(user); await refresh(); }
      setClaimed(true);
      track("welcome_view", { has_program: !!getDraftProfile() || !!data.program });
    })();
  }, [loading, user, data.program, refresh]);

  const days = useMemo(() => schedule(data, new Date(), 14), [data]);
  if (loading || !claimed) return <div className="wrap py-16"><PageSkeleton /></div>;

  const name = user?.firstName?.trim();
  const p = data.program, prof = data.profile;
  const access = hasAccess(data.subscription);
  const first = days.filter((d) => d.planned).slice(0, 3);
  const motivations = ((prof?.funnel?.motivation as string[] | undefined) ?? []).map((m) => MOTIVATION.find(([k]) => k === m)?.[1]).filter(Boolean) as string[];

  return (
    <div className="relative">
      <Burst />
      {/* Hero */}
      <section className="relative z-10 grid items-center gap-10 py-10 lg:grid-cols-[1.1fr_1fr] lg:py-16">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="eyebrow !text-volt">Compte créé · bienvenue dans ton espace</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="display mt-4 text-6xl sm:text-8xl">
            Bienvenue{name ? <>, <span className="text-volt">{name}</span></> : ""} ! <motion.span aria-hidden className="inline-block origin-[70%_70%]" animate={{ rotate: [0, 18, -8, 18, 0] }} transition={{ duration: 1.4, delay: 0.6 }}>👋</motion.span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-5 max-w-xl text-lg text-bone/75">
            {p ? <>Voici ce qui t’attend : <strong className="text-bone">{PROGRAM_TYPES[p.type ?? "fullbody"].title.toLowerCase()}</strong>, construit à partir de tes réponses, avec tes séances déjà placées dans ton calendrier.</> : "Ton espace est prêt. Réponds au questionnaire pour générer ton programme personnalisé."}
          </motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic><ButtonLink href={access ? "/app" : "/abonnement"} size="lg" arrow>{access ? "Aller à mon tableau de bord" : "Débloquer mon programme"}</ButtonLink></Magnetic>
            {!p && <ButtonLink href="/analyser" size="lg" variant="outline">Faire le questionnaire</ButtonLink>}
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.94, rotate: -2 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }} className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] border border-line sm:aspect-[5/4] lg:aspect-[4/5]">
            <PoseVideo clip="livingLunges" objectPosition="50% 50%" className="absolute inset-0" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
            {p && (
              <div className="absolute inset-x-4 bottom-4 grid grid-cols-3 gap-2">
                {[["🗓️", `${p.profile.days}`, "séances / sem."], ["⏱️", `~${p.profile.minutes}`, "min / séance"], ["🧩", `${p.weeks.length}`, "semaines"]].map(([e, v, l]) => (
                  <div key={l} className="rounded-2xl border border-bone/15 bg-ink/70 p-3 text-center backdrop-blur-xl"><Emo>{e}</Emo><p className="display mt-1 text-3xl tabular text-volt">{v}</p><p className="text-[11px] text-bone/70">{l}</p></div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </section>

      {p && prof && (
        <>
          {/* Goals */}
          <motion.section {...up()} className="relative z-10 py-6">
            <h2 className="eyebrow">Tes objectifs</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <GlowCard tilt className="p-5"><Emo className="text-3xl">🎯</Emo><p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Objectif principal</p><p className="mt-1 text-lg font-semibold">{GOALS[prof.goal].title}</p></GlowCard>
              <GlowCard tilt className="p-5"><Emo className="text-3xl">💪</Emo><p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Zones prioritaires</p><p className="mt-1 text-lg font-semibold">{prof.priorities?.length ? prof.priorities.map((c) => CATEGORIES[c]).join(", ") : "Tout le corps"}</p></GlowCard>
              <GlowCard tilt className="p-5"><Emo className="text-3xl">🔥</Emo><p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Ta motivation</p><p className="mt-1 text-lg font-semibold">{motivations[0] ?? "Progresser à ton rythme"}</p></GlowCard>
              <GlowCard tilt className="p-5"><Emo className="text-3xl">📈</Emo><p className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Niveau de départ</p><p className="mt-1 text-lg font-semibold">{["", "Débutant", "Intermédiaire", "Avancé"][prof.level]}</p></GlowCard>
            </div>
          </motion.section>

          {/* Calendar */}
          <motion.section {...up()} className="relative z-10 py-6">
            <div className="flex flex-wrap items-end justify-between gap-2"><h2 className="eyebrow">Ton calendrier · 2 prochaines semaines</h2><p className="text-sm text-mute">Ajusté automatiquement à tes séances réelles</p></div>
            <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
              {days.map((d, i) => (
                <motion.div key={d.key} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03 }}
                  className={cn("flex min-h-24 min-w-0 flex-col rounded-2xl border p-1.5 sm:p-2.5", d.planned ? "border-volt/50 bg-volt/[0.07]" : "border-line", d.isToday && "ring-2 ring-volt/60")}>
                  <span className="font-mono text-[10px] text-mute">{WEEKDAY_SHORT[d.weekday]}</span>
                  <span className={cn("text-lg font-bold tabular", d.isToday && "text-volt")}>{d.date.getDate()}</span>
                  {d.planned ? <span className="mt-auto line-clamp-2 text-[10px] font-semibold leading-tight text-volt sm:text-xs">{d.planned.session.title}</span> : <span className="mt-auto text-[10px] text-mute">repos</span>}
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* First sessions */}
          <motion.section {...up()} className="relative z-10 py-6">
            <h2 className="eyebrow">Tes premières séances</h2>
            <div className="mt-4 grid gap-3 lg:grid-cols-3">
              {first.map((d, k) => {
                const s = d.planned!.session;
                const main = s.items.filter((i) => (i.phase ?? "main") === "main");
                return (
                  <GlowCard key={d.key} tilt className="flex flex-col">
                    <ExerciseDemo demo={getExercise(main[0]?.exerciseId ?? "")?.demo} className="aspect-[16/9] border-b border-line" label={s.title} />
                    <div className="flex flex-1 flex-col p-5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-volt">Séance {k + 1} · {d.date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>
                      <h3 className="display mt-2 text-3xl">{s.title}</h3>
                      <p className="text-sm text-bone/65">{s.focus} · ~{s.estMinutes} min</p>
                      <ul className="mt-4 space-y-1.5 text-sm">{main.slice(0, 4).map((it, i) => <li key={i} className="flex justify-between gap-3"><span className="truncate">{getExercise(it.exerciseId)?.name}</span><span className="shrink-0 font-mono text-xs text-mute">{it.sets} × {fmtTarget(it)}</span></li>)}</ul>
                    </div>
                  </GlowCard>
                );
              })}
            </div>
          </motion.section>
        </>
      )}

      {/* Coach */}
      <motion.section {...up()} className="relative z-10 py-8">
        <GlowCard className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[auto_1fr]">
          <div className="flex items-center gap-4 lg:flex-col lg:items-start"><CoachAvatar size={72} talking /><div><p className="display text-4xl">Ton coach</p><p className="text-sm text-bone/65">Toujours à tes côtés pendant les séances</p></div></div>
          <div className="space-y-4">
            <CoachBubble text={p ? COACH.ready : "Réponds au questionnaire : je construis ton programme en quelques secondes."} speakIt={false} />
            <ul className="grid gap-3 sm:grid-cols-3 text-sm">
              {[["🗣️", "Il te guide pas à pas", "Échauffement, séries, chrono, récupération, avec une voix facultative."], ["🎥", "Il analyse ta technique", "Squat et pompes analysés dans ton navigateur ; la vidéo reste sur ton appareil."], ["💬", "Il répond à tes questions", "Un coach IA qui connaît ton programme, uniquement avec ton accord."]].map(([e, t, d]) => (
                <li key={t} className="rounded-2xl border border-line p-4"><Emo className="text-2xl">{e}</Emo><p className="mt-2 font-semibold">{t}</p><p className="mt-1 text-bone/65">{d}</p></li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3"><VoiceToggle /><span className="text-xs text-mute">Voix de synthèse de ton appareil, gratuite, désactivable à tout moment.</span></div>
          </div>
        </GlowCard>
      </motion.section>

      <motion.section {...up()} className="relative z-10 pb-16 pt-4 text-center">
        <p className="display text-5xl sm:text-6xl">Prochaine étape <Emo>👉</Emo></p>
        <p className="mx-auto mt-3 max-w-xl text-bone/70">{access ? "Ton accès est actif : ton tableau de bord t’attend." : "Choisis ton abonnement pour débloquer tes séances guidées, ton suivi et ton coach. Prix et conditions affichés avant tout paiement."}</p>
        <Magnetic className="mt-6"><ButtonLink href={access ? "/app" : "/abonnement"} size="lg" arrow>{access ? "Ouvrir mon tableau de bord" : "Voir les offres"}</ButtonLink></Magnetic>
        {!access && <p className="mt-4"><Link href="/app" className="text-sm text-mute underline hover:text-bone">Plus tard, explorer mon espace</Link></p>}
      </motion.section>
    </div>
  );
}

export function Welcome() {
  return (
    <AccountProvider>
      <div className="relative min-h-dvh overflow-hidden">
        <Aurora />
        <LocalModeBanner />
        <header className="relative z-10"><div className="wrap flex h-16 items-center justify-between"><Logo href="/app" /><VoiceToggle compact /></div></header>
        <main className="wrap relative"><Inner /></main>
      </div>
    </AccountProvider>
  );
}
