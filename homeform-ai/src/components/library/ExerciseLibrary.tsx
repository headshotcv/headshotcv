"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CATALOG, CATEGORIES, EQUIPMENT, GOAL_TAGS, filterExercises, reqLabel, type Category, type EquipmentId, type LibraryFilter } from "@/lib/catalog";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { useFavorites } from "@/lib/store/favorites";
import { useOverrides } from "@/lib/store/contentOverrides";
import { AiBadge, FavButton, LevelDots } from "./bits";
import { cn } from "@/lib/cn";

const PAGE = 24;

function Select<T extends string | number>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{label}</span>
      <select value={String(value)} onChange={(e) => { const o = options.find(([v]) => String(v) === e.target.value); if (o) onChange(o[0]); }}
        className="focus-ring h-11 rounded-xl border border-line bg-ink-2 px-3 text-sm text-bone">
        {options.map(([v, l]) => <option key={String(v)} value={String(v)}>{l}</option>)}
      </select>
    </label>
  );
}

/** Searchable, filterable library of every exercise. `owned` enables the "Mon matériel" filter. */
export function ExerciseLibrary({ hrefBase, owned, inApp }: { hrefBase: string; owned?: EquipmentId[] | null; inApp?: boolean }) {
  const { favs, toggle, isFav } = useFavorites();
  const [f, setF] = useState<LibraryFilter>({ q: "", category: "", equipment: owned ? "mine" : "", level: 0, goal: "", load: "", jump: "", ai: "", unit: "" });
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const set = (patch: Partial<LibraryFilter>) => { setF((x) => ({ ...x, ...patch })); setLimit(PAGE); };

  const ov = useOverrides();
  const list = useMemo(() => filterExercises(CATALOG.filter((e) => !ov[e.id]?.hidden), { ...f, owned: owned ?? [], favorites: onlyFavs ? favs : null }).sort((a, b) => Number(!!ov[b.id]?.featured) - Number(!!ov[a.id]?.featured)), [f, owned, onlyFavs, favs, ov]);
  const active = Object.entries(f).filter(([k, v]) => v && k !== "q" && !(k === "equipment" && v === "mine" && owned)).length + (onlyFavs ? 1 : 0);

  const eqOptions: [LibraryFilter["equipment"] & string, string][] = [
    ["", "Tout le matériel"], ...(owned ? [["mine", "Mon matériel"] as ["mine", string]] : []), ["none", "Sans matériel"],
    ...(Object.keys(EQUIPMENT) as EquipmentId[]).filter((k) => k !== "none").map((k) => [k, EQUIPMENT[k].label] as [EquipmentId, string]),
  ];

  return (
    <div>
      <div className={cn("sticky z-20 -mx-[var(--gutter)] border-b border-line bg-ink/90 px-[var(--gutter)] py-4 backdrop-blur-xl", inApp ? "top-14 lg:top-16" : "top-16 lg:top-0")}>
        <div className="flex gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Rechercher un exercice</span>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
            <input value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder="Squat, tractions, gainage…" className="focus-ring h-12 w-full rounded-full border border-line bg-ink-2 pl-11 pr-4 text-[15px] placeholder:text-mute" />
          </label>
          <button onClick={() => setOnlyFavs((x) => !x)} aria-pressed={onlyFavs} className={cn("focus-ring flex h-12 items-center gap-2 rounded-full border px-4 text-sm", onlyFavs ? "border-volt bg-volt text-ink" : "border-line text-bone/80")}>
            ♥<span className="hidden sm:inline">Favoris</span>{favs.length > 0 && <span className="font-mono text-xs">{favs.length}</span>}
          </button>
        </div>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          {([["", "Tout"], ...Object.entries(CATEGORIES)] as [Category | "", string][]).map(([k, l]) => (
            <button key={k || "all"} onClick={() => set({ category: k })} aria-pressed={f.category === k}
              className={cn("focus-ring shrink-0 rounded-full border px-4 py-2 text-sm transition-colors", f.category === k ? "border-volt bg-volt/10 text-bone" : "border-line text-bone/65 hover:text-bone")}>
              {l.split(" et ")[0]}
            </button>
          ))}
        </div>
        <details className="group mt-3">
          <summary className="focus-ring inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-bone/80">
            Filtres{active > 0 && <span className="rounded-full bg-volt px-1.5 font-mono text-[10px] text-ink">{active}</span>}
            <span className="transition-transform group-open:rotate-180">⌄</span>
          </summary>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
            <Select label="Matériel" value={f.equipment ?? ""} onChange={(v) => set({ equipment: v })} options={eqOptions} />
            <Select label="Niveau" value={f.level ?? 0} onChange={(v) => set({ level: v })} options={[[0, "Tous"], [1, "Débutant"], [2, "Intermédiaire"], [3, "Avancé"]]} />
            <Select label="Objectif" value={f.goal ?? ""} onChange={(v) => set({ goal: v })} options={[["", "Tous"], ...(Object.entries(GOAL_TAGS) as [keyof typeof GOAL_TAGS, string][])]} />
            <Select label="Charge" value={f.load ?? ""} onChange={(v) => set({ load: v })} options={[["", "Avec ou sans"], ["loaded", "Avec charge"], ["bodyweight", "Poids du corps"]]} />
            <Select label="Sauts" value={f.jump ?? ""} onChange={(v) => set({ jump: v })} options={[["", "Avec ou sans"], ["nojump", "Sans saut"], ["jump", "Avec sauts"]]} />
            <Select label="Analyse IA" value={f.ai ?? ""} onChange={(v) => set({ ai: v })} options={[["", "Tous"], ["available", "Disponible"], ["experimental", "Expérimentale"], ["guided", "Guidé sans IA"]]} />
            <Select label="Format" value={f.unit ?? ""} onChange={(v) => set({ unit: v })} options={[["", "Répétitions ou durée"], ["reps", "Répétitions"], ["seconds", "Durée"]]} />
          </div>
          {active > 0 && <button onClick={() => { setOnlyFavs(false); set({ category: "", equipment: owned ? "mine" : "", level: 0, goal: "", load: "", jump: "", ai: "", unit: "" }); }} className="focus-ring mt-3 text-sm text-mute underline">Réinitialiser les filtres</button>}
        </details>
      </div>

      <p className="mt-6 font-mono text-xs uppercase tracking-[0.14em] text-mute" aria-live="polite">{list.length} exercice{list.length > 1 ? "s" : ""}</p>
      {list.length === 0 ? (
        <div className="py-20 text-center text-bone/70">
          <p className="text-lg">Aucun exercice ne correspond.</p>
          <p className="mt-1 text-sm text-mute">{onlyFavs && favs.length === 0 ? "Ajoute des favoris avec le cœur sur chaque fiche." : "Élargis les filtres ou modifie ta recherche."}</p>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {list.slice(0, limit).map((e) => (
            <li key={e.id} className="min-w-0">
              <Link href={`${hrefBase}/${e.id}`} className="focus-ring group block overflow-hidden rounded-[22px] border border-line bg-ink-2 transition-[border,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-bone/30 hover:shadow-[0_20px_50px_-24px_rgba(212,255,58,0.35)]">
                <div className="relative">
                  <ExerciseDemo demo={e.demo} className="aspect-[16/10]" label={e.name} skeleton={false} />
                  <FavButton on={isFav(e.id)} onClick={() => toggle(e.id)} className="absolute right-3 top-3" />
                  <AiBadge status={e.ai} short className="absolute left-3 top-3" />
                  {ov[e.id]?.featured && <span className="absolute bottom-3 left-3 rounded-full bg-volt px-2.5 py-1 text-[11px] font-semibold text-ink"><span aria-hidden>⭐ </span>Recommandé</span>}
                </div>
                <div className="p-4">
                  <p className="text-lg font-bold leading-tight [font-stretch:85%] group-hover:text-volt">{e.name}</p>
                  <p className="mt-0.5 text-xs text-mute">{e.nameEn}</p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="truncate text-xs text-bone/70">{reqLabel(e.equipment).replace(/Aucun matériel( ou )?/g, "")}</p>
                    <LevelDots level={e.level} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {list.length > limit && (
        <div className="mt-8 text-center">
          <button onClick={() => setLimit((l) => l + PAGE)} className="focus-ring rounded-full border border-line px-6 py-3 text-sm hover:border-volt hover:text-volt">Afficher plus ({list.length - limit})</button>
        </div>
      )}
    </div>
  );
}
