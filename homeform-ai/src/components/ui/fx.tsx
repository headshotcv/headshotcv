"use client";
/**
 * Premium visual primitives shared across the SaaS (funnel, auth, welcome, subscription, dashboard,
 * admin). Every animation respects prefers-reduced-motion; nothing here displays invented data.
 */
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/** Subtle animated background (two blurred volt/teal blobs + a slowly panning grid). */
export function Aurora({ grid = true, className }: { grid?: boolean; className?: string }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      <div className="fx-aurora"><span /><span /></div>
      {grid && <div className="fx-grid" />}
    </div>
  );
}

/** Card with a pointer-following glow and an optional 3D tilt (disabled on touch and reduced motion). */
export function GlowCard({ children, className, tilt = false, as = "div", ...rest }: { children: React.ReactNode; className?: string; tilt?: boolean; as?: "div" | "section" | "article" | "li" } & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 220, damping: 22 });
  const ry = useSpring(0, { stiffness: 220, damping: 22 });
  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    if (tilt && !reduce) { rx.set((0.5 - y) * 6); ry.set((x - 0.5) * 8); }
  };
  const onLeave = () => { rx.set(0); ry.set(0); };
  const M = motion[as] as typeof motion.div;
  return (
    <M ref={ref as React.Ref<HTMLDivElement>} onPointerMove={onMove} onPointerLeave={onLeave} style={tilt ? { rotateX: rx, rotateY: ry, transformPerspective: 900 } : undefined}
      className={cn("fx-card overflow-hidden rounded-[24px]", className)} {...(rest as object)}>
      <span className="fx-card-glow" aria-hidden />
      {children}
    </M>
  );
}

/** Number that counts up when scrolled into view. */
export function CountUp({ value, decimals = 0, className, suffix = "" }: { value: number; decimals?: number; className?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView) return;
    if (reduce) { setV(value); return; }
    const c = animate(0, value, { duration: 1.1, ease: [0.16, 1, 0.3, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, value, reduce]);
  return <span ref={ref} className={cn("tabular", className)}>{v.toLocaleString("fr-FR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
}

/** Circular progress ring. `value` in [0, 1]. */
export function Ring({ value, size = 120, stroke = 10, children, color = "var(--color-volt)", label }: { value: number; size?: number; stroke?: number; children?: React.ReactNode; color?: string; label?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role={label ? "img" : undefined} aria-label={label}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-line)" strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c}
          initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - v) }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}

export interface BarDatum { label: string; value: number; hint?: string }

/** Interactive bar chart: hover / focus / tap shows the exact value. Keyboard accessible. */
export function BarChart({ data, unit = "", height = 160, highlightLast = true, empty = "Pas encore de données." }: { data: BarDatum[]; unit?: string; height?: number; highlightLast?: boolean; empty?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  if (!data.some((d) => d.value > 0)) return <p className="flex items-center justify-center rounded-2xl border border-dashed border-line text-sm text-mute" style={{ height }}>{empty}</p>;
  const shown = active ?? (highlightLast ? data.length - 1 : null);
  return (
    <div>
      <div className="mb-2 h-6 text-sm" aria-live="polite">{shown !== null && <><span className="font-semibold tabular text-volt">{data[shown].value.toLocaleString("fr-FR")}{unit}</span> <span className="text-mute">· {data[shown].hint ?? data[shown].label}</span></>}</div>
      <div className="flex items-end gap-1.5" style={{ height }} role="list">
        {data.map((d, i) => (
          <button key={i} type="button" role="listitem" aria-label={`${d.hint ?? d.label} : ${d.value}${unit}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} onMouseLeave={() => setActive(null)}
            className="focus-ring group flex h-full min-w-0 flex-1 flex-col justify-end">
            <motion.span initial={{ height: 0 }} animate={{ height: `${Math.max(d.value > 0 ? 4 : 2, (d.value / max) * 100)}%` }} transition={{ duration: 0.7, delay: i * 0.03, ease: [0.16, 1, 0.3, 1] }}
              className={cn("block w-full rounded-t-md transition-colors", shown === i ? "bg-volt" : d.value > 0 ? "bg-volt/35 group-hover:bg-volt/60" : "bg-line")} />
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-1.5 font-mono text-[10px] text-mute">{data.map((d, i) => <span key={i} className="min-w-0 flex-1 truncate text-center">{d.label}</span>)}</div>
    </div>
  );
}

/** Smooth area/line chart with hover crosshair. */
export function LineChart({ points, unit = "", height = 140, labels }: { points: number[]; unit?: string; height?: number; labels?: string[] }) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  if (points.length < 2) return <p className="flex items-center justify-center rounded-2xl border border-dashed border-line text-sm text-mute" style={{ height }}>Au moins deux séances nécessaires.</p>;
  const W = 300, H = 100, max = Math.max(...points), min = Math.min(...points), span = Math.max(1, max - min);
  const xy = points.map((p, i) => [(i / (points.length - 1)) * W, H - 8 - ((p - min) / span) * (H - 20)] as const);
  const d = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const h = hover ?? points.length - 1;
  return (
    <div>
      <p className="mb-1 h-6 text-sm"><span className="font-semibold tabular text-volt">{points[h].toLocaleString("fr-FR")}{unit}</span>{labels?.[h] && <span className="text-mute"> · {labels[h]}</span>}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" style={{ height }} preserveAspectRatio="none"
        onPointerMove={(e) => { const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect(); setHover(Math.round(((e.clientX - r.left) / r.width) * (points.length - 1))); }} onPointerLeave={() => setHover(null)} role="img" aria-label={`Évolution : ${points.join(", ")}${unit}`}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--color-volt)" stopOpacity="0.35" /><stop offset="1" stopColor="var(--color-volt)" stopOpacity="0" /></linearGradient></defs>
        <motion.path d={`${d} L${W},${H} L0,${H} Z`} fill={`url(#${id})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
        <motion.path d={d} fill="none" stroke="var(--color-volt)" strokeWidth="2" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1 }} />
        <line x1={xy[h][0]} x2={xy[h][0]} y1="0" y2={H} stroke="var(--color-line)" vectorEffect="non-scaling-stroke" />
        <circle cx={xy[h][0]} cy={xy[h][1]} r="3.5" fill="var(--color-volt)" />
      </svg>
    </div>
  );
}

/** Magnetic primary action: follows the pointer slightly. */
export function Magnetic({ children, className }: { children: React.ReactNode; className?: string }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18 }), sy = useSpring(y, { stiffness: 260, damping: 18 });
  const reduce = useReducedMotion();
  return (
    <motion.div className={cn("inline-block", className)} style={{ x: sx, y: sy }}
      onPointerMove={(e) => { if (reduce || e.pointerType === "touch") return; const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.15); y.set((e.clientY - r.top - r.height / 2) * 0.25); }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.div>
  );
}

/** Staggered entrance for a list of children. */
export function Stagger({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : "hidden"} animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: delay } } }}>
      {children}
    </motion.div>
  );
}
export const staggerItem = { hidden: { opacity: 0, y: 16, scale: 0.98 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const } } };

/** Decorative emoji: hidden from screen readers (the text next to it carries the meaning). */
export function Emo({ children, className }: { children: string; className?: string }) {
  return <span aria-hidden className={cn("inline-block leading-none", className)}>{children}</span>;
}
