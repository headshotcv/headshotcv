import Link from "next/link";
import { MarketingShell, PageHero } from "@/components/marketing/MarketingShell";
import { ProgramSlider } from "@/components/landing/ProgramSlider";
import { PROGRAM_TYPES, type ProgramType } from "@/lib/program/generate";
import { CATALOG, getExercise } from "@/lib/catalog";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { ButtonLink } from "@/components/ui/Button";
import { AiBadge } from "@/components/library/bits";

export const metadata = { title: "Programmes et exercices", description: `22 types de programmes de 4 semaines adaptés à ton matériel, et ${CATALOG.length} exercices détaillés.` };

const FEATURED = ["squat", "pushup", "reverse-lunge", "glute-bridge", "pullup", "db-shoulder-press", "plank", "kb-swing"];
const REQ: Partial<Record<ProgramType, string>> = { dumbbells: "Haltères", bands: "Élastiques", "pullup-bar": "Barre de traction" };

export default function Page() {
  return (
    <MarketingShell>
      <PageHero eyebrow="Programmes" clip="familyPushups" pos="45% 50%" title={<>4 semaines.<br /><span className="text-volt">Ton salon suffit.</span></>} intro="Un questionnaire, ton matériel, un bilan de départ de 10 minutes : le programme est calculé sur ton niveau réel et ton temps. Aucun exercice n’est proposé sans le matériel nécessaire. Chaque séance comprend échauffement, exercices principaux et retour au calme." />
      <section className="py-16"><ProgramSlider /></section>
      <section className="wrap pb-16">
        <h2 className="display text-5xl sm:text-7xl">22 types de programmes</h2>
        <p className="mt-4 max-w-2xl text-bone/70">Choisis-en un, ou laisse le générateur décider d’après ton objectif, tes jours disponibles et ton matériel.</p>
        <ul className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {(Object.keys(PROGRAM_TYPES) as ProgramType[]).map((t) => (
            <li key={t} className="rounded-[20px] border border-line bg-ink-2 p-5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xl font-bold [font-stretch:85%]">{PROGRAM_TYPES[t].title}</h3>
                {REQ[t] && <span className="shrink-0 rounded-full border border-line px-2 py-0.5 font-mono text-[10px] uppercase text-mute">{REQ[t]}</span>}
              </div>
              <p className="mt-2 text-sm text-bone/70">{PROGRAM_TYPES[t].summary}</p>
            </li>
          ))}
        </ul>
      </section>
      <section id="lecons" className="wrap pb-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="display text-5xl sm:text-7xl">{CATALOG.length} exercices</h2>
            <p className="mt-4 max-w-2xl text-bone/70">Démonstration animée, consignes pas à pas, respiration, erreurs fréquentes, sécurité, variantes et statut d’analyse vidéo.</p>
          </div>
          <ButtonLink href="/exercices" arrow>Ouvrir la bibliothèque</ButtonLink>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURED.map((id) => getExercise(id)!).map((e) => (
            <Link key={e.id} href={`/exercices/${e.id}`} className="focus-ring group overflow-hidden rounded-[22px] border border-line bg-ink-2 hover:border-bone/30">
              <ExerciseDemo demo={e.demo} className="aspect-[16/10]" label={e.name} />
              <div className="p-5">
                <AiBadge status={e.ai} short />
                <h3 className="mt-3 text-xl font-bold [font-stretch:85%] group-hover:text-volt">{e.name}</h3>
                <p className="mt-1 text-sm text-bone/70">{e.cue}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-sm text-mute">Démonstrations animées originales générées par MuscleGlow.</p>
      </section>
    </MarketingShell>
  );
}
