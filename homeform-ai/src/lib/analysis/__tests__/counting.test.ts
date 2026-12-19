import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyze } from "../analyze.ts";
import { LiveRepCounter } from "../live.ts";
import { syntheticSequence } from "../synthetic.ts";
import type { ExerciseId, Landmark, PoseFrame, VideoMeta } from "../types.ts";

/** Poses recorded on the real clips of the site (only some landmarks are kept in these files). */
function real(id: string): { frames: PoseFrame[]; meta: VideoMeta } {
  const j = JSON.parse(readFileSync(new URL(`../../../../public/media/poses/${id}.json`, import.meta.url), "utf8")) as { keep: number[]; meta: VideoMeta; frames: [number, [number, number, number][] | null][] };
  return { meta: j.meta, frames: j.frames.map(([t, pts]) => {
    if (!pts) return { t, landmarks: null };
    const lm: Landmark[] = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 0 }));
    j.keep.forEach((i, k) => { lm[i] = { x: pts[k][0], y: pts[k][1], z: 0, visibility: pts[k][2] }; });
    return { t, landmarks: lm };
  }) };
}
const live = (frames: PoseFrame[], ex: ExerciseId, aspect: number) => {
  const c = new LiveRepCounter(ex, aspect);
  let reps = 0;
  for (const f of frames) reps = c.push(f.t, f.landmarks).reps;
  return reps;
};

for (const [id, ex, n] of [["15080", "pushup", 5], ["50762", "pushup", 6], ["4525", "pushup", 3], ["52106", "squat", 3]] as const) {
  test(`real clip ${id}: ${n} ${ex} counted`, () => {
    const v = real(id);
    const r = analyze({ ...v, requestedExercise: ex });
    assert.equal(r.rejection, undefined, JSON.stringify(r.rejection));
    assert.equal(r.summary.repCount, n);
    assert.equal(r.limitations.some((l) => l.includes("mouvement des épaules")), r.reps.length < n);
  });
}

test("live counter never loses reps when its buffer is trimmed", () => {
  const s = syntheticSequence({ exercise: "squat", reps: 5 });
  const dur = s.frames[s.frames.length - 1].t + 0.05;
  const sets = Math.ceil(3000 / s.frames.length);
  const frames = Array.from({ length: sets }, (_, k) => s.frames.map((f) => ({ ...f, t: f.t + k * dur }))).flat();
  const c = new LiveRepCounter("squat", s.meta.width / s.meta.height);
  let max = 0;
  for (const f of frames) { const { reps } = c.push(f.t, f.landmarks); assert.ok(reps >= max, `${max} → ${reps}`); max = reps; }
  assert.ok(Math.abs(max - sets * 5) <= 1, `${max} for ${sets * 5}`);
});

test("live counter: push-ups counted like the full analysis", () => {
  const s = syntheticSequence({ exercise: "pushup", reps: 6 });
  assert.ok(Math.abs(live(s.frames, "pushup", s.meta.width / s.meta.height) - 6) <= 1);
});
