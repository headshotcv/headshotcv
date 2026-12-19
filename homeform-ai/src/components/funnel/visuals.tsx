"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import type { Category } from "@/lib/catalog";
import { cn } from "@/lib/cn";

/* ------------------------------------------------------------ body map */

type Region = { id: string; cat: Category; d: string; label: string };
const FRONT: Region[] = [
  { id: "delt-l", cat: "epaules", label: "Épaules", d: "M62 92c-14 2-22 12-24 26l18 4c2-10 6-18 12-22z" },
  { id: "delt-r", cat: "epaules", label: "Épaules", d: "M138 92c14 2 22 12 24 26l-18 4c-2-10-6-18-12-22z" },
  { id: "pec-l", cat: "pectoraux", label: "Pectoraux", d: "M70 98c10-4 22-4 29 0v32c-12 4-24 3-32-4-2-10-1-20 3-28z" },
  { id: "pec-r", cat: "pectoraux", label: "Pectoraux", d: "M130 98c-10-4-22-4-29 0v32c12 4 24 3 32-4 2-10 1-20-3-28z" },
  { id: "bi-l", cat: "biceps", label: "Biceps", d: "M40 124l16 4c-1 14-3 26-7 36l-14-3c0-14 2-26 5-37z" },
  { id: "bi-r", cat: "biceps", label: "Biceps", d: "M160 124l-16 4c1 14 3 26 7 36l14-3c0-14-2-26-5-37z" },
  { id: "fa-l", cat: "biceps", label: "Avant-bras", d: "M35 166l14 3c-2 16-5 30-9 42l-12-2c1-15 3-29 7-43z" },
  { id: "fa-r", cat: "biceps", label: "Avant-bras", d: "M165 166l-14 3c2 16 5 30 9 42l12-2c-1-15-3-29-7-43z" },
  { id: "abs", cat: "abdos", label: "Abdominaux", d: "M86 136h28v62c-4 6-10 8-14 8s-10-2-14-8z" },
  { id: "obl-l", cat: "abdos", label: "Obliques", d: "M70 134l14 4v58l-12-8c-4-18-4-36-2-54z" },
  { id: "obl-r", cat: "abdos", label: "Obliques", d: "M130 134l-14 4v58l12-8c4-18 4-36 2-54z" },
  { id: "quad-l", cat: "jambes", label: "Quadriceps", d: "M72 214c8-6 18-8 26-6l-2 74c-6 4-14 4-20 0-4-22-6-46-4-68z" },
  { id: "quad-r", cat: "jambes", label: "Quadriceps", d: "M128 214c-8-6-18-8-26-6l2 74c6 4 14 4 20 0 4-22 6-46 4-68z" },
  { id: "calf-l", cat: "mollets", label: "Mollets", d: "M76 298c6 2 14 2 18 0 2 20 0 42-4 60h-10c-4-20-6-40-4-60z" },
  { id: "calf-r", cat: "mollets", label: "Mollets", d: "M124 298c-6 2-14 2-18 0-2 20 0 42 4 60h10c4-20 6-40 4-60z" },
];
const BACK: Region[] = [
  { id: "trap", cat: "dos", label: "Trapèzes", d: "M80 82c8-4 32-4 40 0l14 14c-14-2-26 2-34 10-8-8-20-12-34-10z" },
  { id: "rdelt-l", cat: "epaules", label: "Épaules", d: "M62 92c-14 2-22 12-24 26l18 4c2-10 6-18 12-22z" },
  { id: "rdelt-r", cat: "epaules", label: "Épaules", d: "M138 92c14 2 22 12 24 26l-18 4c-2-10-6-18-12-22z" },
  { id: "lat-l", cat: "dos", label: "Dorsaux", d: "M68 104c10 0 22 4 30 10v56c-10 2-20-2-26-10-6-18-6-38-4-56z" },
  { id: "lat-r", cat: "dos", label: "Dorsaux", d: "M132 104c-10 0-22 4-30 10v56c10 2 20-2 26-10 6-18 6-38 4-56z" },
  { id: "lower", cat: "dos", label: "Lombaires", d: "M84 172c10 4 22 4 32 0v24c-10 6-22 6-32 0z" },
  { id: "tri-l", cat: "triceps", label: "Triceps", d: "M40 124l16 4c-1 14-3 26-7 36l-14-3c0-14 2-26 5-37z" },
  { id: "tri-r", cat: "triceps", label: "Triceps", d: "M160 124l-16 4c1 14 3 26 7 36l14-3c0-14-2-26-5-37z" },
  { id: "glute-l", cat: "fessiers", label: "Fessiers", d: "M72 200c8-4 18-4 27 0v30c-10 4-20 4-28-2-2-10-1-20 1-28z" },
  { id: "glute-r", cat: "fessiers", label: "Fessiers", d: "M128 200c-8-4-18-4-27 0v30c10 4 20 4 28-2 2-10 1-20-1-28z" },
  { id: "ham-l", cat: "fessiers", label: "Ischio-jambiers", d: "M74 236c8 4 16 4 23 0l-1 46c-6 4-14 4-20 0-3-16-3-32-2-46z" },
  { id: "ham-r", cat: "fessiers", label: "Ischio-jambiers", d: "M126 236c-8 4-16 4-23 0l1 46c6 4 14 4 20 0 3-16 3-32 2-46z" },
  { id: "bcalf-l", cat: "mollets", label: "Mollets", d: "M76 298c6 2 14 2 18 0 2 20 0 42-4 60h-10c-4-20-6-40-4-60z" },
  { id: "bcalf-r", cat: "mollets", label: "Mollets", d: "M124 298c-6 2-14 2-18 0-2 20 0 42 4 60h10c4-20 6-40 4-60z" },
];
const SILHOUETTE = "M100 20c13 0 22 10 22 24 0 12-6 20-12 24v8c10 2 20 6 30 12 16 4 24 16 26 32 4 30 8 60 10 92l-12 4c-4-26-8-48-14-68l-4 70c4 32 4 72 0 112h-16c-4-36-6-74-10-112h-20c-4 38-6 76-10 112H74c-4-40-4-80 0-112l-4-70c-6 20-10 42-14 68l-12-4c2-32 6-62 10-92 2-16 10-28 26-32 10-6 20-10 30-12v-8c-6-4-12-12-12-24 0-14 9-24 22-24z";

/** Interactive anatomical silhouette: tap a muscle to select its group. */
export function BodyMap({ value, onToggle }: { value: Category[]; onToggle: (c: Category) => void }) {
  const [side, setSide] = useState<"front" | "back">("front");
  const regions = side === "front" ? FRONT : BACK;
  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 inline-flex rounded-full border border-line p-1 text-sm">
        {(["front", "back"] as const).map((s) => (
          <button key={s} type="button" onClick={() => setSide(s)} aria-pressed={side === s} className={cn("focus-ring rounded-full px-4 py-1.5", side === s ? "bg-volt text-ink" : "text-bone/70")}>{s === "front" ? "Face" : "Dos"}</button>
        ))}
      </div>
      <motion.svg key={side} initial={{ opacity: 0, rotateY: 60 }} animate={{ opacity: 1, rotateY: 0 }} transition={{ duration: 0.35 }} viewBox="0 0 200 380" className="h-[46dvh] max-h-[420px] w-auto" role="group" aria-label="Silhouette : choisis tes groupes musculaires prioritaires">
        <defs>
          <radialGradient id="bm-glow" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="rgb(212 255 58 / 0.10)" /><stop offset="1" stopColor="rgb(212 255 58 / 0)" /></radialGradient>
        </defs>
        <rect width="200" height="380" fill="url(#bm-glow)" />
        <path d={SILHOUETTE} fill="#1b1d1a" stroke="rgb(242 239 232 / 0.15)" />
        {regions.map((r) => {
          const on = value.includes(r.cat);
          return (
            <path key={r.id} d={r.d} role="checkbox" aria-checked={on} aria-label={r.label} tabIndex={0}
              onClick={() => onToggle(r.cat)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onToggle(r.cat); } }}
              className="cursor-pointer outline-none transition-[fill,opacity] duration-200 focus-visible:stroke-[var(--color-volt)]"
              fill={on ? "var(--color-volt)" : "#3a3c36"} fillOpacity={on ? 0.95 : 0.85} stroke={on ? "var(--color-volt)" : "rgb(242 239 232 / 0.25)"} strokeWidth={0.8} />
          );
        })}
      </motion.svg>
    </div>
  );
}

/* ------------------------------------------------------------ slider */

export function BigSlider({ value, min, max, step = 1, unit, onChange, format, marks }: { value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void; format?: (v: number) => string; marks?: [number, string][] }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <p className="display text-center text-[88px] leading-none tabular text-volt sm:text-[110px]">{format ? format(value) : value}<span className="ml-2 text-3xl text-bone/50">{unit}</span></p>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={unit}
        className="hf-range mt-6 w-full" style={{ background: `linear-gradient(90deg, var(--color-volt) ${pct}%, var(--color-line) ${pct}%)` }} />
      {marks && <div className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-mute">{marks.map(([, l]) => <span key={l}>{l}</span>)}</div>}
    </div>
  );
}

/* ------------------------------------------------------------ stopwatch */

/** Real stopwatch: the visitor can actually hold a plank and stop the timer. */
export function Stopwatch({ onStop }: { onStop: (s: number) => void }) {
  const [t, setT] = useState(0);
  const [run, setRun] = useState(false);
  const t0 = useRef(0);
  useEffect(() => {
    if (!run) return;
    t0.current = performance.now() - t * 1000;
    let raf = 0;
    const loop = () => { setT((performance.now() - t0.current) / 1000); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [run]); // eslint-disable-line react-hooks/exhaustive-deps
  const R = 70, C = 2 * Math.PI * R, frac = (t % 60) / 60;
  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 180 180" className="h-44 w-44" aria-hidden>
        <circle cx="90" cy="90" r={R} fill="none" stroke="var(--color-line)" strokeWidth="8" />
        <circle cx="90" cy="90" r={R} fill="none" stroke="var(--color-volt)" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${C * frac} ${C}`} transform="rotate(-90 90 90)" />
        <text x="90" y="102" textAnchor="middle" fill="var(--color-bone)" fontFamily="var(--font-display, inherit)" fontSize="40" fontWeight="800">{t.toFixed(1)}</text>
      </svg>
      <p className="font-mono text-xs uppercase tracking-[0.14em] text-mute" aria-live="polite">{run ? "Tiens la position…" : t > 0 ? `${Math.round(t)} s` : "Prêt ?"}</p>
      <div className="mt-4 flex gap-2">
        {!run ? (
          <button type="button" onClick={() => { setT(0); setRun(true); }} className="focus-ring rounded-full bg-volt px-6 py-3 font-semibold text-ink">{t > 0 ? "Recommencer" : "Démarrer le chrono"}</button>
        ) : (
          <button type="button" onClick={() => { setRun(false); onStop(Math.round(t)); }} className="focus-ring rounded-full bg-flare px-6 py-3 font-semibold text-ink">Stop</button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ dumbbell */

export function DumbbellViz({ kg }: { kg: number }) {
  const s = Math.min(1, 0.35 + kg / 40);
  return (
    <svg viewBox="0 0 240 100" className="mx-auto h-24 w-full max-w-xs" aria-hidden>
      <motion.g animate={{ scale: s }} style={{ originX: "120px", originY: "50px" }} transition={{ type: "spring", stiffness: 200, damping: 18 }}>
        <rect x="70" y="44" width="100" height="12" rx="4" fill="#6b6a60" />
        {[-1, 1].map((d) => (
          <g key={d}>
            <rect x={d < 0 ? 40 : 170} y="22" width="30" height="56" rx="8" fill="#2a2b27" stroke="var(--color-volt)" strokeOpacity="0.5" />
            <rect x={d < 0 ? 28 : 200} y="30" width="12" height="40" rx="5" fill="#1b1d1a" stroke="rgb(242 239 232 / 0.2)" />
          </g>
        ))}
      </motion.g>
    </svg>
  );
}

/* ------------------------------------------------------------ sleep */

export function SleepViz({ hours }: { hours: number }) {
  const ok = hours >= 7;
  return (
    <svg viewBox="0 0 240 120" className="mx-auto h-28 w-full max-w-sm" aria-hidden>
      <path d="M20 110a100 100 0 01200 0" fill="none" stroke="var(--color-line)" strokeWidth="10" strokeLinecap="round" />
      <motion.path d="M20 110a100 100 0 01200 0" fill="none" stroke={ok ? "var(--color-volt)" : "var(--color-flare)"} strokeWidth="10" strokeLinecap="round" initial={false} animate={{ pathLength: Math.min(1, (hours - 3) / 7) }} transition={{ duration: 0.4 }} />
      <motion.g animate={{ y: ok ? 0 : 4, opacity: 1 }}>
        <path d="M132 58a22 22 0 11-24-26 18 18 0 0024 26z" fill="var(--color-bone)" opacity="0.9" />
      </motion.g>
    </svg>
  );
}

/* ------------------------------------------------------------ week calendar */

const DAY = ["L", "M", "M", "J", "V", "S", "D"];
export { trainingDays } from "@/lib/program/schedule";
import { trainingDays } from "@/lib/program/schedule";
export function WeekCalendar({ days, labels }: { days: number; labels?: string[] }) {
  const on = trainingDays(days);
  return (
    <div className="grid grid-cols-7 gap-1.5">
      {DAY.map((d, i) => {
        const k = on.indexOf(i);
        return (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className={cn("flex aspect-[3/4] min-w-0 flex-col items-center justify-between overflow-hidden rounded-xl border p-1 text-center sm:p-2", k >= 0 ? "border-volt bg-volt/10" : "border-line")}>
            <span className="font-mono text-[10px] text-mute">{d}</span>
            {k >= 0 ? <span className="display text-xl text-volt sm:text-2xl">{String.fromCharCode(65 + k)}</span> : <span className="text-[9px] text-mute">repos</span>}
            <span className="w-full truncate text-[8px] leading-tight text-bone/60 sm:text-[9px]">{k >= 0 ? labels?.[k] ?? "" : ""}</span>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------ planned progression */

/** Line of the PLANNED targets of the generated programme (objectives, not predicted results). */
export function PlannedProgress({ points, unit, label }: { points: number[]; unit: string; label: string }) {
  if (points.length < 2) return null;
  const W = 300, H = 140, max = Math.max(...points) * 1.15, min = Math.min(...points) * 0.8;
  const x = (i: number) => 24 + (i * (W - 48)) / (points.length - 1);
  const y = (v: number) => H - 24 - ((v - min) / (max - min || 1)) * (H - 48);
  const d = points.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${label} : ${points.join(", ")} ${unit}`}>
        <motion.path d={d} fill="none" stroke="var(--color-volt)" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9 }} />
        {points.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r="5" fill="var(--color-ink)" stroke="var(--color-volt)" strokeWidth="2" />
            <text x={x(i)} y={y(v) - 12} textAnchor="middle" fill="var(--color-bone)" fontSize="12" fontWeight="700">{v}</text>
            <text x={x(i)} y={H - 4} textAnchor="middle" fill="var(--color-mute)" fontSize="10" fontFamily="var(--font-mono)">S{i + 1}</text>
          </g>
        ))}
      </svg>
      <figcaption className="mt-1 text-xs text-mute">{label} ({unit}) : objectifs prévus par ton programme, pas une promesse de résultat.</figcaption>
    </figure>
  );
}
