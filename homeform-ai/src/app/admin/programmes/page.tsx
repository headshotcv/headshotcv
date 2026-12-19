import { PROGRAM_TYPES, generateProgram, type ProgramType } from "@/lib/program/generate";
export const dynamic = "force-dynamic";
export default function Page() {
  const rows = (Object.entries(PROGRAM_TYPES) as [ProgramType, (typeof PROGRAM_TYPES)[ProgramType]][]).map(([id, t]) => {
    const p = generateProgram({ goal: "renforcement", level: 2, days: 3, minutes: 25, equipment: ["none"], programType: id });
    const ex = new Set(p.weeks.flatMap((w) => w.sessions.flatMap((s) => s.items.map((i) => i.exerciseId)))).size;
    return { id, title: t.title, summary: t.summary, days: t.days.length, ex };
  });
  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Générateur</p><h1 className="display mt-2 text-5xl sm:text-6xl">Programmes</h1></div>
      <p className="text-sm text-bone/70">{rows.length} types de programmes. Exemple calculé en direct pour un profil intermédiaire sans matériel, 3 séances de 25 min (si un type exige du matériel, le générateur bascule sur Full Body). Les règles de génération sont dans src/lib/program/generate.ts.</p>
      <div className="fx-card overflow-x-auto rounded-[24px]">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line font-mono text-[10px] uppercase tracking-[0.12em] text-mute"><tr><th className="p-3">Type</th><th>Description</th><th className="text-right">Séances types</th><th className="pr-4 text-right">Exercices (exemple)</th></tr></thead>
          <tbody className="divide-y divide-line">{rows.map((r) => <tr key={r.id}><td className="p-3"><span className="font-semibold">{r.title}</span><span className="block font-mono text-[11px] text-mute">{r.id}</span></td><td className="text-bone/75">{r.summary}</td><td className="text-right tabular">{r.days}</td><td className="pr-4 text-right tabular">{r.ex}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
