/**
 * Keyframes for the animated exercise demonstrations (side view, facing right,
 * model units = body-height fraction, y up, ground ≈ 0.035).
 * Demonstrations interpolate between keyframe A and B.
 */
import { pushupJoints, squatJoints, type Joints } from "@/lib/analysis/synthetic";

type V = { x: number; y: number };
const v = (x: number, y: number): V => ({ x, y });

function lerpV(a: V, b: V, t: number): V { return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }

export function lerpJoints(a: Joints, b: Joints, t: number): Joints {
  const out = {} as Joints;
  for (const k of Object.keys(a) as (keyof Joints)[]) {
    if (k === "far") continue;
    (out as Record<string, V>)[k] = lerpV(a[k] as V, b[k] as V, t);
  }
  if (a.far || b.far) {
    out.far = {};
    const keys = new Set([...Object.keys(a.far ?? {}), ...Object.keys(b.far ?? {})]) as Set<keyof NonNullable<Joints["far"]>>;
    for (const k of keys) {
      const A = a.far?.[k] ?? (a as unknown as Record<string, V>)[k];
      const B = b.far?.[k] ?? (b as unknown as Record<string, V>)[k];
      out.far[k] = lerpV(A, B, t);
    }
  }
  return out;
}

export type DemoKey =
  | "squat" | "chair-squat" | "wall-sit" | "pushup" | "incline-pushup" | "knee-pushup"
  | "lunge" | "glute-bridge" | "plank" | "superman" | "calf-raise" | "chair-dip" | "mountain-climber" | "pike-pushup"
  | "hinge" | "row" | "press" | "curl" | "raise" | "pullup" | "crunch" | "leg-raise" | "high-knee" | "jump-squat"
  | "hip-thrust" | "dead-bug" | "bird-dog" | "hollow" | "burpee"
  | "step-up" | "overhead-ext" | "kickback" | "dip" | "quad-stretch" | "child" | "cobra" | "seated-ext";

export interface Demo { a: Joints; b: Joints; hold?: boolean; prop?: "chair" | "wall" | "sofa" | "bar" | "bench" | "box" | "bars" | "seat" }

/* ---------- forward kinematics for original demonstrations ---------- */
const L = { shin: 0.22, thigh: 0.22, torso: 0.27, neck: 0.09, upper: 0.15, fore: 0.14 };
const d2r = (d: number) => (d * Math.PI) / 180;
/** rounded so that server and browser (different Math.sin/cos implementations) render identical SVG (no hydration mismatch) */
const q6 = (x: number) => Math.round(x * 1e6) / 1e6;
const step = (p: V, deg: number, len: number): V => ({ x: q6(p.x + Math.cos(d2r(deg)) * len), y: q6(p.y + Math.sin(d2r(deg)) * len) });
interface Angles {
  /** absolute directions in degrees: 0 = forward (right), 90 = up, -90 = down */
  thigh: number; shin: number; torso: number; upper: number; fore: number;
  neck?: number; foot?: number;
  far?: Partial<Pick<Angles, "thigh" | "shin" | "upper" | "fore" | "foot">>;
}
/** Builds a pose from segment angles, rooted at the hip, then rests it on the floor (or hangs it). */
function fk(a: Angles, opts: { floor?: number; by?: "all" | "feet"; anchor?: { joint: "wrist"; at: V } } = {}): Joints {
  const build = (hip: V, g: Angles) => {
    const knee = step(hip, g.thigh, L.thigh);
    const ankle = step(knee, g.shin, L.shin);
    const shoulder = step(hip, g.torso, L.torso);
    const elbow = step(shoulder, g.upper, L.upper);
    const wrist = step(elbow, g.fore, L.fore);
    const nose = step(shoulder, g.neck ?? g.torso + 6, L.neck);
    const f = g.foot ?? 0;
    return { nose, shoulder, elbow, wrist, hip, knee, ankle, heel: step(ankle, f + 230, 0.05), toe: step(ankle, f - 28, 0.096) };
  };
  const hip0 = { x: 0, y: 0 };
  const j = build(hip0, a) as Joints;
  if (a.far) {
    const f = build(hip0, { ...a, ...a.far });
    j.far = { knee: f.knee, ankle: f.ankle, heel: f.heel, toe: f.toe, elbow: f.elbow, wrist: f.wrist };
  }
  let dx = 0, dy = 0;
  if (opts.anchor) { dx = opts.anchor.at.x - j.wrist.x; dy = opts.anchor.at.y - j.wrist.y; }
  else {
    const pts = opts.by === "feet" ? [j.heel, j.toe, j.ankle, ...(j.far ? [j.far.heel!, j.far.toe!, j.far.ankle!] : [])] : [j.nose, j.shoulder, j.elbow, j.wrist, j.hip, j.knee, j.ankle, j.heel, j.toe, ...Object.values(j.far ?? {})];
    dy = (opts.floor ?? 0.035) - Math.min(...pts.map((p) => p.y));
  }
  const mv = (p: V): V => ({ x: p.x + dx, y: p.y + dy });
  const out = Object.fromEntries(Object.entries(j).filter(([k]) => k !== "far").map(([k, p]) => [k, mv(p as V)])) as unknown as Joints;
  if (j.far) out.far = Object.fromEntries(Object.entries(j.far).map(([k, p]) => [k, mv(p as V)])) as Joints["far"];
  return out;
}
const STAND: Angles = { thigh: -90, shin: -90, torso: 90, upper: -92, fore: -90 };
const SUPINE: Angles = { thigh: 45, shin: -60, torso: 180, upper: 0, fore: 0, neck: 182, foot: 0 };

const pushTop = pushupJoints(0);
const pushBottom = pushupJoints(1);

function raise(j: Joints, dy: number, pivot: V, deg: number): Joints {
  // rotate whole figure around pivot by deg (used for incline push-ups)
  const r = (deg * Math.PI) / 180;
  const rot = (p: V): V => ({ x: q6(pivot.x + (p.x - pivot.x) * Math.cos(r) - (p.y - pivot.y) * Math.sin(r)), y: q6(pivot.y + (p.x - pivot.x) * Math.sin(r) + (p.y - pivot.y) * Math.cos(r) + dy) });
  const out = {} as Joints;
  for (const k of Object.keys(j) as (keyof Joints)[]) if (k !== "far") (out as Record<string, V>)[k] = rot(j[k] as V);
  return out;
}

const pullA = fk({ ...STAND, upper: 90, fore: 90, thigh: -92, shin: -88, foot: -60 }, { anchor: { joint: "wrist", at: { x: 0.02, y: 1.25 } } });
const pullB = fk({ thigh: -70, shin: -110, torso: 95, upper: -55, fore: 100, foot: -60 }, { anchor: { joint: "wrist", at: { x: 0.02, y: 1.25 } } });

const dipA = fk({ thigh: -80, shin: -120, torso: 88, upper: -90, fore: -90, foot: -40 }, { anchor: { joint: "wrist", at: { x: 0.02, y: 0.62 } } });
const dipB = fk({ thigh: -75, shin: -125, torso: 80, upper: -130, fore: -50, foot: -40 }, { anchor: { joint: "wrist", at: { x: 0.02, y: 0.62 } } });

export const DEMOS: Record<DemoKey, Demo> = {
  "step-up": { a: fk({ ...STAND, thigh: -15, shin: -95, upper: -80, fore: -60, far: { thigh: -95, shin: -88, upper: -100, fore: -95 } }, { by: "feet" }), b: fk({ ...STAND, far: { thigh: -60, shin: -120 } }, { floor: 0.035 + 0.2, by: "feet" }), prop: "box" },
  "overhead-ext": { a: fk({ ...STAND, upper: 95, fore: 92 }, { by: "feet" }), b: fk({ ...STAND, upper: 100, fore: -70 }, { by: "feet" }) },
  kickback: { a: fk({ thigh: -72, shin: -100, torso: 30, upper: 185, fore: -90 }, { by: "feet" }), b: fk({ thigh: -72, shin: -100, torso: 30, upper: 185, fore: 180 }, { by: "feet" }) },
  dip: { a: dipA, b: dipB, prop: "bars" },
  "quad-stretch": { a: fk({ ...STAND, thigh: -94, shin: 100, upper: -150, fore: 120, far: { thigh: -90, shin: -90, upper: -60, fore: -20 } }, { by: "all" }), b: fk({ ...STAND, thigh: -98, shin: 105, upper: -150, fore: 120, far: { thigh: -90, shin: -90, upper: -60, fore: -20 } }, { by: "all" }), hold: true },
  child: { a: fk({ thigh: -20, shin: 180, torso: 30, upper: 20, fore: 10, neck: 0, foot: 180 }, { floor: 0.04 }), b: fk({ thigh: -15, shin: 180, torso: 12, upper: 5, fore: 0, neck: -10, foot: 180 }, { floor: 0.04 }), hold: true },
  cobra: { a: fk({ thigh: 180, shin: 180, torso: 8, upper: -100, fore: -80, neck: 15, foot: 200 }, { floor: 0.04 }), b: fk({ thigh: 182, shin: 180, torso: 32, upper: -95, fore: -85, neck: 50, foot: 200 }, { floor: 0.04 }), hold: true },
  "seated-ext": { a: fk({ thigh: 0, shin: -90, torso: 92, upper: -95, fore: -95, far: { thigh: 0, shin: -90 } }, { by: "feet" }), b: fk({ thigh: 0, shin: -2, torso: 92, upper: -95, fore: -95, foot: 90, far: { thigh: 0, shin: -90, foot: 0 } }, { floor: 0.035, by: "all" }), prop: "seat" },
  hinge: { a: fk(STAND, { by: "feet" }), b: fk({ thigh: -78, shin: -96, torso: 18, upper: -90, fore: -90 }, { by: "feet" }) },
  row: { a: fk({ thigh: -72, shin: -100, torso: 30, upper: -90, fore: -90 }, { by: "feet" }), b: fk({ thigh: -72, shin: -100, torso: 30, upper: 175, fore: -80 }, { by: "feet" }) },
  press: { a: fk({ ...STAND, upper: -70, fore: 95 }, { by: "feet" }), b: fk({ ...STAND, upper: 88, fore: 90 }, { by: "feet" }) },
  curl: { a: fk({ ...STAND, upper: -94, fore: -86 }, { by: "feet" }), b: fk({ ...STAND, upper: -96, fore: 62 }, { by: "feet" }) },
  raise: { a: fk({ ...STAND, upper: -90, fore: -88 }, { by: "feet" }), b: fk({ ...STAND, upper: -2, fore: 0 }, { by: "feet" }) },
  pullup: { a: pullA, b: pullB, prop: "bar" },
  crunch: { a: fk({ ...SUPINE, upper: 5, fore: 5 }, { floor: 0.06 }), b: fk({ ...SUPINE, torso: 148, neck: 140, upper: 15, fore: 15 }, { floor: 0.06 }) },
  "leg-raise": { a: fk({ ...SUPINE, thigh: 8, shin: 6, upper: -2, fore: 0, foot: 80 }, { floor: 0.06 }), b: fk({ ...SUPINE, thigh: 85, shin: 88, upper: -2, fore: 0, foot: 170 }, { floor: 0.06 }) },
  "high-knee": { a: fk({ ...STAND, upper: -60, fore: 20, far: { thigh: -90, shin: -90, upper: -120, fore: -60 } }, { by: "feet" }), b: fk({ ...STAND, thigh: -2, shin: -95, upper: -120, fore: -60, far: { thigh: -90, shin: -90, upper: -60, fore: 20 } }, { floor: 0.035, by: "all" }) },
  "jump-squat": { a: squatJoints(1, { kneeMin: 95 }), b: fk({ ...STAND, upper: -100, fore: -100, foot: -30 }, { floor: 0.12, by: "all" }) },
  "hip-thrust": { a: fk({ thigh: 25, shin: -80, torso: 150, upper: -150, fore: -170, neck: 150 }, { by: "feet" }), b: fk({ thigh: 8, shin: -88, torso: 178, upper: -170, fore: -175, neck: 175 }, { by: "feet" }), prop: "bench" },
  "dead-bug": { a: fk({ ...SUPINE, thigh: 90, shin: 0, upper: 90, fore: 90, foot: 90 }, { floor: 0.06 }), b: fk({ ...SUPINE, thigh: 25, shin: 15, upper: 165, fore: 170, foot: 100, far: { thigh: 90, shin: 0, upper: 90, fore: 90 } }, { floor: 0.06 }) },
  "bird-dog": { a: fk({ thigh: -90, shin: 180, torso: 0, upper: -90, fore: -90, neck: 10, foot: 90 }, { floor: 0.04 }), b: fk({ thigh: 180, shin: 180, torso: 0, upper: 2, fore: 2, neck: 10, foot: 100, far: { thigh: -90, shin: 180, upper: -90, fore: -90 } }, { floor: 0.04 }) },
  hollow: { a: fk({ ...SUPINE, thigh: 18, shin: 16, torso: 165, upper: 175, fore: 178, neck: 160 }, { floor: 0.05 }), b: fk({ ...SUPINE, thigh: 22, shin: 20, torso: 160, upper: 172, fore: 175, neck: 155 }, { floor: 0.05 }), hold: true },
  burpee: { a: squatJoints(1, { kneeMin: 60, leanMax: 60 }), b: pushupJoints(0) },
  squat: { a: squatJoints(0), b: squatJoints(1) },
  "chair-squat": { a: squatJoints(0, { kneeMin: 100 }), b: squatJoints(1, { kneeMin: 100, leanMax: 35 }), prop: "chair" },
  "wall-sit": { a: squatJoints(0.92, { kneeMin: 92, leanMax: 2, shinMax: 4 }), b: squatJoints(0.96, { kneeMin: 92, leanMax: 2, shinMax: 4 }), hold: true, prop: "wall" },
  pushup: { a: pushTop, b: pushBottom },
  "incline-pushup": { a: raise(pushTop, 0, pushTop.toe, 22), b: raise(pushBottom, 0, pushBottom.toe, 22), prop: "sofa" },
  "knee-pushup": {
    a: { ...pushTop, knee: v(0.22, 0.05), ankle: v(0.02, 0.07), heel: v(0.0, 0.1), toe: v(-0.02, 0.05), hip: v(0.4, 0.17) },
    b: { ...pushBottom, knee: v(0.22, 0.05), ankle: v(0.02, 0.07), heel: v(0.0, 0.1), toe: v(-0.02, 0.05), hip: v(0.4, 0.1) },
  },
  plank: { a: { ...pushTop }, b: { ...pushTop, hip: { x: pushTop.hip.x, y: pushTop.hip.y + 0.008 } }, hold: true },
  lunge: {
    a: { nose: v(0.03, 0.93), shoulder: v(0.0, 0.81), elbow: v(0.0, 0.66), wrist: v(0.01, 0.52), hip: v(0.0, 0.54), knee: v(0.08, 0.32), ankle: v(0.1, 0.08), heel: v(0.07, 0.04), toe: v(0.19, 0.035), far: { knee: v(-0.08, 0.32), ankle: v(-0.18, 0.12), heel: v(-0.2, 0.15), toe: v(-0.22, 0.035), elbow: v(-0.01, 0.66), wrist: v(0.0, 0.52) } },
    b: { nose: v(0.0, 0.73), shoulder: v(-0.02, 0.61), elbow: v(-0.02, 0.46), wrist: v(-0.01, 0.32), hip: v(-0.04, 0.34), knee: v(0.16, 0.25), ankle: v(0.1, 0.08), heel: v(0.07, 0.04), toe: v(0.19, 0.035), far: { knee: v(-0.14, 0.06), ankle: v(-0.32, 0.1), heel: v(-0.34, 0.12), toe: v(-0.3, 0.035), elbow: v(-0.03, 0.46), wrist: v(-0.02, 0.32) } },
  },
  "glute-bridge": {
    a: { nose: v(-0.36, 0.09), shoulder: v(-0.24, 0.07), elbow: v(-0.1, 0.05), wrist: v(0.03, 0.05), hip: v(0.02, 0.08), knee: v(0.2, 0.24), ankle: v(0.3, 0.07), heel: v(0.28, 0.04), toe: v(0.38, 0.04) },
    b: { nose: v(-0.36, 0.09), shoulder: v(-0.24, 0.08), elbow: v(-0.1, 0.05), wrist: v(0.03, 0.05), hip: v(0.02, 0.24), knee: v(0.22, 0.3), ankle: v(0.3, 0.07), heel: v(0.28, 0.04), toe: v(0.38, 0.04) },
  },
  superman: {
    a: { nose: v(0.38, 0.1), shoulder: v(0.28, 0.08), elbow: v(0.42, 0.08), wrist: v(0.55, 0.08), hip: v(0.0, 0.08), knee: v(-0.22, 0.06), ankle: v(-0.43, 0.06), heel: v(-0.43, 0.09), toe: v(-0.47, 0.04) },
    b: { nose: v(0.37, 0.18), shoulder: v(0.27, 0.13), elbow: v(0.41, 0.17), wrist: v(0.54, 0.2), hip: v(0.0, 0.08), knee: v(-0.21, 0.11), ankle: v(-0.42, 0.15), heel: v(-0.42, 0.18), toe: v(-0.46, 0.13) },
  },
  "calf-raise": { a: squatJoints(0), b: { ...squatJoints(0), ...Object.fromEntries(Object.entries(squatJoints(0)).filter(([k]) => k !== "toe").map(([k, p]) => [k, { x: (p as V).x + 0.02, y: (p as V).y + 0.07 }])) } as Joints },
  "chair-dip": {
    a: { nose: v(0.07, 0.86), shoulder: v(0.0, 0.73), elbow: v(-0.03, 0.59), wrist: v(-0.06, 0.46), hip: v(0.0, 0.47), knee: v(0.22, 0.42), ankle: v(0.3, 0.08), heel: v(0.27, 0.04), toe: v(0.37, 0.035) },
    b: { nose: v(0.08, 0.72), shoulder: v(0.02, 0.59), elbow: v(-0.12, 0.55), wrist: v(-0.06, 0.46), hip: v(0.02, 0.33), knee: v(0.23, 0.35), ankle: v(0.3, 0.08), heel: v(0.27, 0.04), toe: v(0.37, 0.035) },
    prop: "chair",
  },
  "mountain-climber": {
    a: { ...pushTop, far: { knee: v(0.5, 0.2), ankle: v(0.33, 0.12), heel: v(0.31, 0.14), toe: v(0.36, 0.05) } },
    b: { ...pushTop, knee: v(0.5, 0.2), ankle: v(0.33, 0.12), heel: v(0.31, 0.14), toe: v(0.36, 0.05), far: { knee: pushTop.knee, ankle: pushTop.ankle, heel: pushTop.heel, toe: pushTop.toe } },
  },
  "pike-pushup": {
    a: { nose: v(0.6, 0.2), shoulder: v(0.52, 0.27), elbow: v(0.57, 0.15), wrist: v(0.62, 0.04), hip: v(0.32, 0.5), knee: v(0.17, 0.27), ankle: v(0.03, 0.07), heel: v(0.0, 0.1), toe: v(0.05, 0.035) },
    b: { nose: v(0.64, 0.07), shoulder: v(0.54, 0.16), elbow: v(0.5, 0.11), wrist: v(0.62, 0.04), hip: v(0.32, 0.45), knee: v(0.17, 0.25), ankle: v(0.03, 0.07), heel: v(0.0, 0.1), toe: v(0.05, 0.035) },
  },
};
