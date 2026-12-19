"use client";
import { useMemo } from "react";
import { Athlete } from "./Athlete";
import { useClock } from "./useClock";
import { DEMOS, lerpJoints, type DemoKey } from "@/lib/program/poses";
import type { Joints } from "@/lib/analysis/synthetic";
import { cn } from "@/lib/cn";

function jointAngle(j: Joints, h: "knee" | "elbow" | "hip") {
  const [a, b, c] = h === "knee" ? [j.hip, j.knee, j.ankle] : h === "elbow" ? [j.shoulder, j.elbow, j.wrist] : [j.shoulder, j.hip, j.knee];
  const v1 = { x: a.x - b.x, y: a.y - b.y }, v2 = { x: c.x - b.x, y: c.y - b.y };
  const d = Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y) || 1;
  return (Math.acos(Math.max(-1, Math.min(1, (v1.x * v2.x + v1.y * v2.y) / d))) * 180) / Math.PI;
}

/** Looping, original stick-volume demonstration of an exercise (side view). */
export function ExerciseDemo({ demo, className, skeleton = true, label, highlight }: { demo?: DemoKey; className?: string; skeleton?: boolean; label?: string; highlight?: "knee" | "elbow" | "hip" }) {
  const { t, ref } = useClock(!!demo, 1);
  const d = demo ? DEMOS[demo] : undefined;
  const W = 600, H = 420, ground = H * 0.86;

  const { joints, scale, origin } = useMemo(() => {
    if (!d) return { joints: null, scale: 1, origin: { x: 0, y: 0 } };
    const period = 2.6;
    const u = (t % period) / period;
    const phase = d.hold ? 0.5 - 0.5 * Math.cos(2 * Math.PI * u) : u < 0.12 ? 0 : u < 0.5 ? 0.5 - 0.5 * Math.cos(Math.PI * ((u - 0.12) / 0.38)) : u < 0.58 ? 1 : 0.5 + 0.5 * Math.cos(Math.PI * ((u - 0.58) / 0.42));
    const j: Joints = lerpJoints(d.a, d.b, phase);
    // fit both keyframes in the viewport
    const pts = [d.a, d.b].flatMap((k) => [...Object.entries(k).filter(([n]) => n !== "far").map(([, v]) => v as { x: number; y: number }), ...Object.values(k.far ?? {})]);
    const minX = Math.min(...pts.map((p) => p.x)) - 0.08, maxX = Math.max(...pts.map((p) => p.x)) + 0.08;
    const maxY = Math.max(...pts.map((p) => p.y)) + 0.08;
    // rounded: identical SVG on the server and in the browser (no hydration mismatch)
    const sc = Math.round(Math.min((W * 0.9) / (maxX - minX), (ground - 20) / maxY) * 1000) / 1000;
    const ox = Math.round((W / 2 - ((minX + maxX) / 2) * sc) * 1000) / 1000;
    return { joints: j, scale: sc, origin: { x: ox, y: ground + 0.035 * sc } };
  }, [t, d]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden bg-ink-2", className)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={label ? `Démonstration : ${label}` : "Démonstration indisponible"}>
        <defs>
          <radialGradient id="demo-glow" cx="0.5" cy="0.9" r="0.7">
            <stop offset="0" stopColor="rgb(212 255 58 / 0.08)" />
            <stop offset="1" stopColor="rgb(212 255 58 / 0)" />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill="url(#demo-glow)" />
        <line x1={0} x2={W} y1={ground} y2={ground} stroke="rgb(242 239 232 / 0.12)" />
        {d?.prop === "wall" && <rect x={origin.x - 0.13 * scale} y={20} width={8} height={ground - 20} fill="rgb(242 239 232 / 0.1)" />}
        {d?.prop === "chair" && demo === "chair-squat" && (
          <g fill="none" stroke="rgb(242 239 232 / 0.22)" strokeWidth={3}>
            <path d={`M ${origin.x - 0.32 * scale} ${ground} V ${ground - 0.45 * scale} M ${origin.x - 0.32 * scale} ${ground - 0.4 * scale} H ${origin.x - 0.08 * scale} V ${ground}`} />
          </g>
        )}
        {d?.prop === "chair" && demo === "chair-dip" && (
          <g fill="none" stroke="rgb(242 239 232 / 0.22)" strokeWidth={3}>
            <path d={`M ${origin.x - 0.3 * scale} ${ground} V ${ground - 0.42 * scale} H ${origin.x - 0.04 * scale} V ${ground} M ${origin.x - 0.3 * scale} ${ground - 0.42 * scale} V ${ground - 0.85 * scale}`} />
          </g>
        )}
        {d?.prop === "sofa" && joints && (
          <rect x={origin.x + joints.wrist.x * scale - 30} y={origin.y - joints.wrist.y * scale} width={W} height={ground} rx={10} fill="rgb(242 239 232 / 0.07)" />
        )}
        {d?.prop === "bar" && (
          <g stroke="rgb(242 239 232 / 0.3)" strokeWidth={5} strokeLinecap="round">
            <line x1={origin.x + (d.a.wrist.x - 0.25) * scale} x2={origin.x + (d.a.wrist.x + 0.25) * scale} y1={origin.y - d.a.wrist.y * scale} y2={origin.y - d.a.wrist.y * scale} />
          </g>
        )}
        {d?.prop === "bench" && (
          <rect x={origin.x + (d.a.shoulder.x - 0.12) * scale} y={origin.y - (d.a.shoulder.y - 0.03) * scale} width={0.28 * scale} height={(d.a.shoulder.y - 0.065) * scale} rx={6} fill="rgb(242 239 232 / 0.1)" />
        )}
        {d?.prop === "box" && (
          <rect x={origin.x + (d.b.ankle.x - 0.14) * scale} y={origin.y - 0.235 * scale} width={0.32 * scale} height={0.2 * scale} rx={4} fill="rgb(242 239 232 / 0.1)" stroke="rgb(242 239 232 / 0.18)" />
        )}
        {d?.prop === "bars" && (
          <g stroke="rgb(242 239 232 / 0.3)" strokeWidth={5} strokeLinecap="round">
            <line x1={origin.x + (d.a.wrist.x - 0.2) * scale} x2={origin.x + (d.a.wrist.x + 0.2) * scale} y1={origin.y - (d.a.wrist.y - 0.01) * scale} y2={origin.y - (d.a.wrist.y - 0.01) * scale} />
            <line x1={origin.x + (d.a.wrist.x + 0.18) * scale} x2={origin.x + (d.a.wrist.x + 0.18) * scale} y1={origin.y - (d.a.wrist.y - 0.01) * scale} y2={ground} />
          </g>
        )}
        {d?.prop === "seat" && (
          <g fill="none" stroke="rgb(242 239 232 / 0.22)" strokeWidth={3}>
            <path d={`M ${origin.x + (d.a.hip.x - 0.12) * scale} ${ground} V ${origin.y - (d.a.hip.y - 0.05) * scale} H ${origin.x + (d.a.hip.x + 0.16) * scale} V ${ground} M ${origin.x + (d.a.hip.x - 0.12) * scale} ${origin.y - (d.a.hip.y - 0.05) * scale} V ${origin.y - (d.a.hip.y + 0.35) * scale}`} />
          </g>
        )}
        {joints && <Athlete joints={joints} origin={origin} scale={scale} skeleton={skeleton || !!highlight} highlight={highlight ?? null} angleLabel={highlight ? `${Math.round(jointAngle(joints, highlight))}°` : undefined} />}
        {!joints && (
          <g>
            <g transform={`translate(${W / 2 - 40} ${H / 2 - 78})`} fill="none" stroke="rgb(212 255 58 / 0.55)" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
              <circle cx={40} cy={14} r={12} /><path d="M40 28v52M40 44l-26 18M40 44l26 18M40 80l-18 44M40 80l18 44" />
            </g>
            <text x={W / 2} y={H / 2 + 80} textAnchor="middle" fill="var(--color-bone)" fontFamily="var(--font-mono)" fontSize={22} letterSpacing={3}>DÉMONSTRATION EN PRÉPARATION</text>
            <text x={W / 2} y={H / 2 + 112} textAnchor="middle" fill="var(--color-mute)" fontSize={20}>Suis les consignes pas à pas</text>
          </g>
        )}
      </svg>
    </div>
  );
}
