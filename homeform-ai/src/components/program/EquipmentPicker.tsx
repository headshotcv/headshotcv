"use client";
import { BAND_LABEL, EQUIPMENT, type BandLevel, type EquipmentDetails, type EquipmentId } from "@/lib/catalog";
import { DUMBBELL_KG, GYM_EQUIPMENT, HOME_EQUIPMENT, KETTLEBELL_KG, needsDetails } from "./quiz";
import { cn } from "@/lib/cn";

export function Chip({ on, onClick, children, className }: { on: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" role="checkbox" aria-checked={on} onClick={onClick}
      className={cn("focus-ring flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-left text-sm transition-colors", on ? "border-volt bg-volt/10 text-bone" : "border-line text-bone/75 hover:border-bone/30", className)}>
      <span className={cn("flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border", on ? "border-volt bg-volt" : "border-bone/30")}>
        {on && <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-ink"><path d="M2 6l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="2.2" /></svg>}
      </span>
      {children}
    </button>
  );
}

/** Multi-select of home equipment. "Aucun matériel" is exclusive. */
export function EquipmentPicker({ value, onChange }: { value: EquipmentId[]; onChange: (v: EquipmentId[]) => void }) {
  const toggle = (id: EquipmentId) => {
    if (id === "none") return onChange(["none"]);
    const rest = value.filter((x) => x !== "none");
    const next = rest.includes(id) ? rest.filter((x) => x !== id) : [...rest, id];
    onChange(next.length ? next : ["none"]);
  };
  const group = (title: string, ids: EquipmentId[]) => (
    <div>
      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-mute">{title}</p>
      <div className="mt-2 flex flex-wrap gap-2">{ids.map((id) => <Chip key={id} on={value.includes(id)} onClick={() => toggle(id)}>{EQUIPMENT[id].label}</Chip>)}</div>
    </div>
  );
  return (
    <div className="space-y-5">
      {group("Objets du quotidien", HOME_EQUIPMENT)}
      {group("Matériel sportif", GYM_EQUIPMENT)}
      <p className="text-sm text-mute">Les exercices avec du mobilier ne sont proposés que sur des supports stables et adaptés à l’effort.</p>
    </div>
  );
}

function KgChips({ label, all, value, onChange }: { label: string; all: number[]; value: number[]; onChange: (v: number[]) => void }) {
  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {all.map((kg) => {
          const on = value.includes(kg);
          return <button key={kg} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== kg) : [...value, kg].sort((a, b) => a - b))}
            className={cn("focus-ring min-h-10 min-w-14 rounded-full border px-3 font-mono text-sm tabular", on ? "border-volt bg-volt text-ink" : "border-line text-bone/75 hover:border-bone/30")}>{String(kg).replace(".", ",")} kg</button>;
        })}
      </div>
    </div>
  );
}

/** Weights, number of dumbbells, band resistance… only for the equipment the user selected. */
export function EquipmentDetailsForm({ equipment, value, onChange }: { equipment: EquipmentId[]; value: EquipmentDetails; onChange: (v: EquipmentDetails) => void }) {
  if (!needsDetails(equipment)) return <p className="text-bone/70">Rien à préciser pour ce matériel.</p>;
  const has = (...ids: EquipmentId[]) => ids.some((i) => equipment.includes(i));
  const set = (patch: Partial<EquipmentDetails>) => onChange({ ...value, ...patch });
  const num = (v: string) => { const n = Number(v.replace(",", ".")); return Number.isFinite(n) && n > 0 ? Math.min(n, 400) : undefined; };
  return (
    <div className="space-y-7">
      {has("dumbbells", "dumbbells-light") && (
        <div className="space-y-4">
          <KgChips label="Poids de tes haltères (par haltère)" all={DUMBBELL_KG} value={value.dumbbellKg ?? []} onChange={(v) => set({ dumbbellKg: v })} />
          <div>
            <p className="text-sm font-semibold">Nombre d’haltères</p>
            <div className="mt-2 flex gap-2">
              {([[1, "Un seul"], [2, "Une paire"]] as const).map(([n, l]) => <Chip key={n} on={value.dumbbellCount === n} onClick={() => set({ dumbbellCount: n })}>{l}</Chip>)}
            </div>
          </div>
        </div>
      )}
      {has("kettlebell") && <KgChips label="Poids de tes kettlebells" all={KETTLEBELL_KG} value={value.kettlebellKg ?? []} onChange={(v) => set({ kettlebellKg: v })} />}
      {has("band", "miniband") && (
        <div>
          <p className="text-sm font-semibold">Résistance de tes élastiques</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(BAND_LABEL) as BandLevel[]).map((b) => { const on = value.bandLevels?.includes(b) ?? false; return <Chip key={b} on={on} onClick={() => set({ bandLevels: on ? value.bandLevels!.filter((x) => x !== b) : [...(value.bandLevels ?? []), b] })}>{BAND_LABEL[b]}</Chip>; })}
          </div>
        </div>
      )}
      {has("barbell") && (
        <label className="block">
          <span className="text-sm font-semibold">Charge totale disponible (barre + disques)</span>
          <span className="mt-2 flex items-center gap-2"><input inputMode="decimal" defaultValue={value.barbellKg ?? ""} onChange={(e) => set({ barbellKg: num(e.target.value) })} className="focus-ring h-11 w-28 rounded-xl border border-line bg-ink-2 px-3 text-right font-mono" placeholder="40" /> kg</span>
        </label>
      )}
      {has("backpack") && (
        <label className="block">
          <span className="text-sm font-semibold">Charge maximale dans ton sac à dos</span>
          <span className="mt-2 flex items-center gap-2"><input inputMode="decimal" defaultValue={value.backpackKg ?? ""} onChange={(e) => set({ backpackKg: num(e.target.value) })} className="focus-ring h-11 w-28 rounded-xl border border-line bg-ink-2 px-3 text-right font-mono" placeholder="8" /> kg</span>
          <span className="mt-1 block text-xs text-mute">Livres, bouteilles d’eau… répartis pour que le sac ne bouge pas.</span>
        </label>
      )}
    </div>
  );
}
