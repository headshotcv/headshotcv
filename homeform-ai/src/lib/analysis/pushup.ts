/**
 * Second signal for push-ups. Filmed in profile, the elbow is often hidden or barely bends in 2D, so
 * the elbow angle alone misses repetitions. The shoulders still go down towards the hands on every
 * push-up: that height is used to COUNT the repetitions the elbow did not show. These repetitions
 * have no measured angle and are never used for the technique observations.
 */
import type { Landmark } from "./types.ts";
import { L } from "./landmarks.ts";
import { median } from "./geometry.ts";
import { smooth } from "./signal.ts";
import { bodyInclination } from "./classify.ts";
import { segmentReps, type RepWindow } from "./reps.ts";

export interface HeightSample { height: number | null; plank: boolean }

/** Shoulder height above the hands, in % of the torso length (independent of the camera distance). */
export function shoulderHeight(lm: Landmark[] | null, aspect: number): HeightSample {
  if (!lm) return { height: null, plank: false };
  const seen = (a: number, b: number) => Math.max(lm[a].visibility, lm[b].visibility) >= 0.5;
  const x = (a: number, b: number) => ((lm[a].x + lm[b].x) / 2) * aspect;
  const y = (a: number, b: number) => (lm[a].y + lm[b].y) / 2;
  const torso = Math.hypot(x(L.leftShoulder, L.rightShoulder) - x(L.leftHip, L.rightHip), y(L.leftShoulder, L.rightShoulder) - y(L.leftHip, L.rightHip));
  const ok = torso > 0.02 && seen(L.leftWrist, L.rightWrist) && seen(L.leftShoulder, L.rightShoulder) && seen(L.leftHip, L.rightHip);
  return { height: ok ? ((y(L.leftWrist, L.rightWrist) - y(L.leftShoulder, L.rightShoulder)) / torso) * 100 : null, plank: bodyInclination(lm, aspect) < 40 };
}

/** Repetitions seen only through the shoulders. Conservative: they must look like the measured ones. */
export function heightOnlyReps(measured: RepWindow[], samples: HeightSample[], times: number[]): RepWindow[] {
  if (measured.length < 2) return []; // nothing reliable to compare with
  const h = smooth(samples.map((s) => s.height));
  const travel = (w: RepWindow) => {
    const seg = h.slice(w.start, w.end + 1).filter((v): v is number => v !== null);
    return seg.length ? Math.max(...seg) - Math.min(...seg) : 0;
  };
  const typical = median(measured.map(travel));
  if (typical < 15) return [];
  return segmentReps(h, times, { minRange: 20, hi: 0.8 }).filter((w) => {
    if (measured.some((m) => w.start < m.end && m.start < w.end)) return false;
    const t = travel(w);
    if (t < typical * 0.6 || t > typical * 1.6) return false;
    const win = samples.slice(w.start, w.end + 1);
    return win.filter((s) => s.plank).length >= win.length * 0.9;
  });
}
