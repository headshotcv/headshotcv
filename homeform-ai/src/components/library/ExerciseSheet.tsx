"use client";
import Link from "next/link";
import { getExercise, variantsOf, reqLabel, CATEGORIES, MUSCLES, type CatalogExercise } from "@/lib/catalog";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { useOverrides } from "@/lib/store/contentOverrides";
import { useFavorites } from "@/lib/store/favorites";
import { AiBadge, FavButton, LEVEL_LABEL, LevelDots } from "./bits";
import { ButtonLink } from "@/components/ui/Button";

export interface ExerciseHistoryEntry { date: string; unit: "reps" | "seconds"; sets: { target: number; done: number }[] }

const unitLabel = (u: "reps" | "seconds", n: number) => (u === "reps" ? `${n} rép.` : n >= 120 ? `${Math.round(n / 60)} min` : `${n} s`);

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[22px] border border-line p-5 sm:p-6">
      <h2 className="eyebrow">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function AltCard({ label, id, hrefBase }: { label: string; id?: string; hrefBase: string }) {
  const e = id ? getExercise(id) : undefined;
  if (!e || e.retired) return null;
  return (
    <Link href={`${hrefBase}/${e.id}`} className="focus-ring group flex items-center gap-3 rounded-2xl border border-line p-3 hover:border-bone/30">
      <ExerciseDemo demo={e.demo} skeleton={false} className="h-14 w-20 shrink-0 rounded-xl" label={e.name} />
      <span className="min-w-0">
        <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{label}</span>
        <span className="block truncate font-semibold group-hover:text-volt">{e.name}</span>
      </span>
    </Link>
  );
}

/** Full exercise sheet. `history` is the user's real logged sets (absent on the public page). */
export function ExerciseSheet({ exercise: e, hrefBase, history, analyseHref }: { exercise: CatalogExercise; hrefBase: string; history?: ExerciseHistoryEntry[] | null; analyseHref?: string }) {
  const { isFav, toggle } = useFavorites();
  const others = variantsOf(e).filter((v) => ![e.easier, e.harder, e.noEquipmentAlt, e.lowImpactAlt].includes(v.id));
  const video = useOverrides()[e.id]?.video;
  const best = history?.length ? Math.max(...history.flatMap((h) => h.sets.map((s) => s.done))) : null;

  return (
    <article className="pb-16">
      <Link href={hrefBase} className="focus-ring font-mono text-xs uppercase tracking-[0.14em] text-bone/70 hover:text-bone">← Tous les exercices</Link>
      <div className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="relative overflow-hidden rounded-[28px] border border-line">
          {video ? <video src={video} className="aspect-[4/3] w-full object-cover" controls playsInline muted loop preload="metadata" aria-label={`Vidéo : ${e.name}`} /> : <ExerciseDemo demo={e.demo} className="aspect-[4/3]" label={e.name} />}
          <FavButton on={isFav(e.id)} onClick={() => toggle(e.id)} className="absolute right-4 top-4 h-11 w-11" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <AiBadge status={e.ai} />
            {e.categories.map((c) => <span key={c} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-bone/70">{CATEGORIES[c]}</span>)}
          </div>
          <h1 className="display mt-4 text-5xl sm:text-6xl">{e.name}</h1>
          <p className="mt-1 text-bone/60">{e.nameEn}</p>
          <p className="mt-5 text-lg text-bone/85"><span className="text-volt">Repère · </span>{e.cue}</p>
          <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line text-sm">
            {[
              ["Muscle principal", MUSCLES[e.primary]],
              ["Secondaires", e.secondary.length ? e.secondary.map((m) => MUSCLES[m]).join(", ") : "—"],
              ["Matériel", reqLabel(e.equipment)],
              ["Niveau", <span key="l" className="flex items-center gap-2">{LEVEL_LABEL[e.level]} <LevelDots level={e.level} /></span>],
              ["Séries × " + (e.unit === "reps" ? "répétitions" : "durée"), `${e.unit === "seconds" && e.base[0] >= 300 ? 1 : 3} × ${e.base.map((n) => unitLabel(e.unit, n)).join(" / ")}${e.perSide ? " par côté" : ""}`],
              ["Récupération", `${e.rest} s entre les séries`],
            ].map(([k, v]) => (
              <div key={String(k)} className="bg-ink p-4"><dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{k}</dt><dd className="mt-1 text-bone/90">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-mute">Repères débutant / intermédiaire / avancé. Ton programme ajuste ces valeurs à ton niveau réel.</p>
        </div>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Block title="Exécution">
          <p className="text-sm text-bone/60">Position de départ</p>
          <p className="mt-1 text-bone/90">{e.start}</p>
          <ol className="mt-4 space-y-3">
            {e.steps.map((s, i) => (
              <li key={i} className="flex gap-3"><span className="font-mono text-sm text-volt">{String(i + 1).padStart(2, "0")}</span><span className="text-bone/85">{s}</span></li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-bone/60">Position finale</p>
          <p className="mt-1 text-bone/90">{e.end}</p>
        </Block>
        <div className="grid gap-4">
          <Block title="Respiration"><p className="text-bone/85">{e.breathing}</p></Block>
          <Block title="Erreurs fréquentes"><ul className="space-y-2">{e.mistakes.map((m) => <li key={m} className="flex gap-2 text-bone/85"><span className="text-flare">✕</span>{m}</li>)}</ul></Block>
          <section className="rounded-[22px] border border-flare/30 bg-flare/[0.04] p-5 sm:p-6">
            <h2 className="eyebrow !text-flare">Sécurité</h2>
            <ul className="mt-3 space-y-2 text-bone/85">{e.safety.map((s) => <li key={s}>{s}</li>)}</ul>
          </section>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Block title="Variantes et alternatives">
          <div className="grid gap-2">
            <AltCard label="Plus facile" id={e.easier} hrefBase={hrefBase} />
            <AltCard label="Plus difficile" id={e.harder} hrefBase={hrefBase} />
            <AltCard label="Sans matériel" id={e.noEquipmentAlt} hrefBase={hrefBase} />
            <AltCard label="Faible impact" id={e.lowImpactAlt} hrefBase={hrefBase} />
            {!e.easier && !e.harder && !e.noEquipmentAlt && !e.lowImpactAlt && others.length === 0 && <p className="text-sm text-mute">Pas de variante référencée pour l’instant.</p>}
          </div>
          {others.length > 0 && (
            <>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-mute">Même mouvement</p>
              <div className="mt-2 flex flex-wrap gap-2">{others.map((o) => <Link key={o.id} href={`${hrefBase}/${o.id}`} className="focus-ring rounded-full border border-line px-3 py-1.5 text-sm text-bone/80 hover:border-volt hover:text-volt">{o.name}</Link>)}</div>
            </>
          )}
        </Block>
        <div className="grid gap-4">
          <Block title="Analyse vidéo IA">
            <AiBadge status={e.ai} />
            <p className="mt-3 text-bone/80">
              {e.ai === "available" && "Filme ta série : le squelette, les angles, le comptage des répétitions et l’amplitude sont mesurés sur ton appareil. Les mesures sont des estimations 2D."}
              {e.ai === "experimental" && "Analyse en cours de validation : le comptage et les mesures peuvent manquer de fiabilité. Les résultats sont signalés comme expérimentaux."}
              {e.ai === "guided" && "Cet exercice n’est pas encore analysé par l’IA. Suis la démonstration et les consignes : aucune mesure n’est affichée plutôt qu’une mesure peu fiable."}
            </p>
            {e.ai !== "guided" && analyseHref && <ButtonLink href={analyseHref} size="sm" className="mt-4" arrow>Analyser mon mouvement</ButtonLink>}
          </Block>
          <Block title="Mon historique">
            {history === undefined ? (
              <p className="text-bone/70">Ton historique personnel s’affiche ici quand tu es connecté et que tu as réalisé cet exercice en séance.</p>
            ) : history === null || history.length === 0 ? (
              <p className="text-bone/70">Pas encore réalisé en séance. Tes performances apparaîtront ici après ta première séance enregistrée.</p>
            ) : (
              <>
                <p className="display text-5xl text-volt tabular">{unitLabel(history[0].unit, best!)}</p>
                <p className="text-sm text-mute">Meilleure série enregistrée</p>
                <ul className="mt-4 divide-y divide-line text-sm">
                  {history.slice(0, 6).map((h, i) => (
                    <li key={i} className="flex justify-between py-2"><span className="text-bone/70">{new Date(h.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span><span className="font-mono tabular">{h.sets.map((s) => s.done).join(" · ")} {h.unit === "reps" ? "rép." : "s"}</span></li>
                  ))}
                </ul>
              </>
            )}
          </Block>
        </div>
      </div>
      <p className="mt-8 text-xs text-mute">Démonstration animée originale MuscleGlow. Ces consignes ne remplacent pas l’avis d’un professionnel de santé ; en cas de douleur, arrête l’exercice.</p>
    </article>
  );
}
