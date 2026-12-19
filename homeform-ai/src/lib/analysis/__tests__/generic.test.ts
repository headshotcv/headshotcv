import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../analyze.ts";
import type { Landmark, PoseFrame } from "../types.ts";

/** Minimal synthetic skeleton (side view, normalised coords, 16:9). Angles in degrees, 0 = right, 90 = up. */
type Pose = { hip: [number, number]; torso: number; thigh: number; shin: number; upper: number; fore: number };
const AR = 16 / 9;
const step = (p: [number, number], deg: number, len: number): [number, number] => [p[0] + (Math.cos((deg * Math.PI) / 180) * len) / AR, p[1] - Math.sin((deg * Math.PI) / 180) * len];
function landmarks(p: Pose): Landmark[] {
  const knee = step(p.hip, p.thigh, 0.2), ankle = step(knee, p.shin, 0.2), sh = step(p.hip, p.torso, 0.25), el = step(sh, p.upper, 0.14), wr = step(el, p.fore, 0.13), nose = step(sh, p.torso + 5, 0.08);
  const lm: Landmark[] = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 0 }));
  const put = (i: number, [x, y]: [number, number], v = 0.95) => { lm[i] = { x, y, z: 0, visibility: v }; };
  put(0, nose); put(11, sh); put(13, el); put(15, wr); put(23, p.hip); put(25, knee); put(27, ankle);
  put(12, [sh[0] + 0.005, sh[1]], 0.6); put(14, [el[0] + 0.005, el[1]], 0.6); put(16, [wr[0] + 0.005, wr[1]], 0.6); put(24, [p.hip[0] + 0.005, p.hip[1]], 0.6); put(26, [knee[0] + 0.005, knee[1]], 0.6); put(28, [ankle[0] + 0.005, ankle[1]], 0.6);
  return lm;
}
/** reps oscillating between pose a and b (cosine), 15 fps, 1 s still at both ends */
function seq(a: Pose, b: Pose, reps: number, per = 2): { frames: PoseFrame[]; meta: { width: number; height: number; duration: number } } {
  const frames: PoseFrame[] = [];
  const dur = reps * per + 2;
  for (let t = 0; t <= dur; t += 1 / 15) {
    const u = t < 1 || t > dur - 1 ? 0 : 0.5 - 0.5 * Math.cos((2 * Math.PI * (t - 1)) / per);
    const mix = (k: keyof Pose) => (k === "hip" ? ([a.hip[0] + (b.hip[0] - a.hip[0]) * u, a.hip[1] + (b.hip[1] - a.hip[1]) * u] as [number, number]) : (a[k] as number) + ((b[k] as number) - (a[k] as number)) * u);
    const p = Object.fromEntries((Object.keys(a) as (keyof Pose)[]).map((k) => [k, mix(k)])) as unknown as Pose;
    frames.push({ t, landmarks: landmarks(p), luma: 120 });
  }
  return { frames, meta: { width: 1280, height: 720, duration: dur } };
}
const STAND: Pose = { hip: [0.5, 0.55], torso: 90, thigh: -90, shin: -90, upper: -92, fore: -88 };

test("curl: 5 reps counted, experimental, full range", () => {
  const s = seq(STAND, { ...STAND, fore: 70 }, 5);
  const r = analyze({ ...s, requestedExercise: "curl" });
  assert.equal(r.rejection, undefined, JSON.stringify(r.rejection));
  assert.equal(r.summary.repCount, 5);
  assert.equal(r.experimental, true);
  assert.equal(r.status, "uncertain");
  assert.ok(r.observations.some((o) => o.id === "curl_range_good"), r.observations.map((o) => o.id).join());
});

test("press (inverted movement): 4 reps", () => {
  const s = seq({ ...STAND, upper: -60, fore: 95 }, { ...STAND, upper: 88, fore: 90 }, 4);
  const r = analyze({ ...s, requestedExercise: "press" });
  assert.equal(r.summary.repCount, 4, JSON.stringify(r.rejection));
});

test("lunge (most bent knee): 4 reps", () => {
  const s = seq(STAND, { ...STAND, hip: [0.5, 0.68], thigh: -20, shin: -95 }, 4);
  const r = analyze({ ...s, requestedExercise: "lunge" });
  assert.equal(r.summary.repCount, 4, JSON.stringify(r.rejection));
});

test("bridge lying (inverted hip angle): 3 reps", () => {
  const lying: Pose = { hip: [0.5, 0.8], torso: 180, thigh: 40, shin: -70, upper: -10, fore: 0 };
  const s = seq(lying, { ...lying, hip: [0.5, 0.66], torso: 200, thigh: 15 }, 3);
  const r = analyze({ ...s, requestedExercise: "bridge" });
  assert.equal(r.summary.repCount, 3, JSON.stringify(r.rejection));
});

test("pull-up requires hanging (wrists above the head)", () => {
  // knees bent behind (typical hanging position) so that the whole body stays in the frame
  const hang: Pose = { hip: [0.5, 0.7], torso: 90, thigh: -70, shin: -150, upper: 88, fore: 90 };
  const ok = analyze({ ...seq(hang, { ...hang, hip: [0.5, 0.62], upper: 150, fore: 60 }, 4), requestedExercise: "pullup" });
  assert.equal(ok.summary.repCount, 4, JSON.stringify(ok.rejection));
  const standing = analyze({ ...seq(STAND, { ...STAND, fore: 70 }, 4), requestedExercise: "pullup" });
  assert.equal(standing.rejection?.code, "exercise_mismatch");
});

test("lateral raise: 4 reps; no movement = no reps; wrong posture refused", () => {
  assert.equal(analyze({ ...seq(STAND, { ...STAND, upper: 0, fore: 0 }, 4), requestedExercise: "lateral-raise" }).summary.repCount, 4);
  assert.equal(analyze({ ...seq(STAND, STAND, 4), requestedExercise: "curl" }).rejection?.code, "no_reps");
  const lying: Pose = { hip: [0.5, 0.8], torso: 180, thigh: 0, shin: 0, upper: -10, fore: 0 };
  assert.equal(analyze({ ...seq(lying, { ...lying, fore: 90 }, 4), requestedExercise: "curl" }).rejection?.code, "exercise_mismatch");
});
