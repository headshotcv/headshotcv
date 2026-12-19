import type { AiStatus } from "@/lib/catalog";
import { AI_LABEL } from "@/lib/catalog";
import { cn } from "@/lib/cn";

export function AiBadge({ status, short, className }: { status: AiStatus; short?: boolean; className?: string }) {
  const label = short ? (status === "available" ? "Analyse IA" : status === "experimental" ? "IA expérimentale" : "Guidé") : AI_LABEL[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em]",
      status === "available" ? "bg-volt text-ink" : status === "experimental" ? "border border-volt/50 text-volt" : "border border-line text-mute", className)}>
      {status !== "guided" && <span className={cn("h-1.5 w-1.5 rounded-full", status === "available" ? "bg-ink" : "bg-volt")} />}
      {label}
    </span>
  );
}

export const LEVEL_LABEL = { 1: "Débutant", 2: "Intermédiaire", 3: "Avancé" } as const;

export function LevelDots({ level }: { level: 1 | 2 | 3 }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Niveau ${LEVEL_LABEL[level]}`} title={LEVEL_LABEL[level]}>
      {[1, 2, 3].map((i) => <span key={i} className={cn("h-1.5 w-3 rounded-full", i <= level ? "bg-volt" : "bg-line")} />)}
    </span>
  );
}

export function FavButton({ on, onClick, className }: { on: boolean; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }} aria-pressed={on} aria-label={on ? "Retirer des favoris" : "Ajouter aux favoris"}
      className={cn("focus-ring flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition-colors", on ? "border-volt bg-volt text-ink" : "border-white/15 bg-black/50 text-bone hover:border-volt", className)}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.8}><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" strokeLinejoin="round" /></svg>
    </button>
  );
}
