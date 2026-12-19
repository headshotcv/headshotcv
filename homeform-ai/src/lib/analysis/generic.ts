/**
 * Generic, profile-driven analysis for the EXPERIMENTAL movements (lunge, bridge, curl, press,
 * pull-up, lateral raise). Same quality gate, smoothing and rep segmentation as the validated engine;
 * observations are limited to what the primary angle really measures (range, end positions,
 * regularity, tempo) and are always marked with a reduced confidence.
 */
import type { AnalysisResult, Observation, PoseFrame, RepMetrics, SeriesPoint, VideoMeta } from "./types.ts";
import { angle, mean, median, std, toPoint } from "./geometry.ts";
import { smooth } from "./signal.ts";
import { segmentReps } from "./reps.ts";
import { assessQuality, REJECTION_TEXT } from "./quality.ts";
import { bodyInclination, pickSide } from "./classify.ts";
import { THRESHOLDS as T } from "./thresholds.ts";
import { PROFILES, type MotionId } from "./profiles.ts";
import type { Side } from "./landmarks.ts";

const VIS = T.detection.minVisibility;
const r0 = (x: number) => Math.round(x);
const r1 = (x: number) => Math.round(x * 10) / 10;

const LIMITS = [
  "Analyse expérimentale : ce mouvement est en cours de validation. Le comptage et les mesures peuvent être imprécis.",
  "Les angles sont estimés en 2D à partir de la vidéo et dépendent de l'angle de la caméra.",
  "L'analyse décrit uniquement ce qui est visible. Elle ne détecte pas de blessure et ne pose aucun diagnostic. En cas de douleur, arrête l'exercice et consulte un professionnel de santé.",
];

function angleAt(lm: NonNullable<PoseFrame["landmarks"]>, ids: [number, number, number], aspect: number) {
  if (ids.some((i) => lm[i].visibility < VIS)) return null;
  const p = (i: number) => toPoint(lm[i], aspect);
  return angle(p(ids[0]), p(ids[1]), p(ids[2]));
}

/** Posture gate: refuses a video that obviously does not match the chosen movement. */
function postureOk(frames: PoseFrame[], aspect: number, posture: (typeof PROFILES)[MotionId]["posture"]) {
  const usable = frames.filter((f) => f.landmarks);
  if (posture === "any" || usable.length < 10) return true;
  if (posture === "hanging") {
    // wrists above the nose most of the time
    const up = usable.filter((f) => { const lm = f.landmarks!; return Math.min(lm[15].y, lm[16].y) < lm[0].y; }).length;
    return up / usable.length >= 0.6;
  }
  const incl = usable.map((f) => bodyInclination(f.landmarks!, aspect));
  if (posture === "upright") return incl.filter((a) => a > 55).length / incl.length >= 0.6;
  return incl.filter((a) => a < 45).length / incl.length >= 0.6; // horizontal / lying
}

export function analyzeGeneric(frames: PoseFrame[], meta: VideoMeta, id: MotionId): AnalysisResult {
  const P = PROFILES[id];
  const aspect = meta.width / meta.height;
  const q = assessQuality(frames, meta);
  const base: AnalysisResult = {
    version: 1, status: "rejected", requestedExercise: id, exercise: null, exerciseConfidence: 0, view: "inconnue", side: "left",
    quality: q.checks, reps: [], series: [], observations: [], limitations: LIMITS, experimental: true,
    summary: { repCount: 0, avgMinAngle: null, minAngleSpread: null, avgRepDuration: null, repDurationSpread: null, avgSecondary: null },
    meta: { ...meta, framesAnalysed: frames.length, detectionRate: q.detectionRate }, createdAt: new Date().toISOString(),
  };
  if (q.rejection) return { ...base, rejection: q.rejection };
  if (!postureOk(frames, aspect, P.posture)) return { ...base, rejection: { code: "exercise_mismatch", ...REJECTION_TEXT.exercise_mismatch } };

  const usable = frames.filter((f) => f.landmarks);
  const side: Side = pickSide(usable);
  const raw = frames.map((f) => {
    if (!f.landmarks) return null;
    if (P.bothSides) {
      const a = angleAt(f.landmarks, P.joints("left"), aspect), b = angleAt(f.landmarks, P.joints("right"), aspect);
      return a === null ? b : b === null ? a : Math.min(a, b);
    }
    return angleAt(f.landmarks, P.joints(side), aspect) ?? angleAt(f.landmarks, P.joints(side === "left" ? "right" : "left"), aspect);
  });
  const primary = smooth(raw);
  // segmentation expects "large = start of the rep": invert movements that start at the small angle
  const signal = P.invert ? primary.map((x) => (x === null ? null : 360 - x)) : primary;
  const times = frames.map((f) => f.t);
  const windows = segmentReps(signal, times, { minRange: P.minRange });
  const series: SeriesPoint[] = frames.map((f, i) => ({ t: r1(f.t * 10) / 10, angle: primary[i] === null ? null : r1(primary[i]!) }));
  if (!windows.length) return { ...base, exercise: id, series, rejection: { code: "no_reps", ...REJECTION_TEXT.no_reps } };

  const reps: RepMetrics[] = windows.map((w, k) => {
    const seg = primary.slice(w.start, w.end + 1).filter((x): x is number => x !== null);
    return {
      index: k + 1, start: r1(times[w.start]), bottom: r1(times[w.bottom]), end: r1(times[w.end]),
      // minAngle = angle at the turning point of the rep (most bent, or most extended for inverted movements)
      minAngle: r1(primary[w.bottom]!), topAngle: r1(P.invert ? Math.min(...seg) : Math.max(...seg)),
      descent: r1(times[w.bottom] - times[w.start]), ascent: r1(times[w.end] - times[w.bottom]), secondary: NaN,
    };
  });

  const peaks = reps.map((r) => r.minAngle), ends = reps.map((r) => r.topAngle), durs = reps.map((r) => r.end - r.start);
  const obs: Observation[] = [];
  const conf: Observation["confidence"] = "faible";
  const medPeak = median(peaks);
  const g = P.good ?? {};
  if (g.peak !== undefined) {
    const reached = P.invert ? medPeak >= g.peak : medPeak <= g.peak;
    obs.push(reached
      ? { id: `${id}_range_good`, kind: "strength", title: "Bonne amplitude", detail: `Le ${P.joint} atteint une amplitude complète sur la majorité des répétitions.`, evidence: `Angle du ${P.joint} au point clé : ${r0(medPeak)}° (médiane)`, moments: reps.map((r) => r.bottom), confidence: conf }
      : { id: `${id}_range_partial`, kind: "improve", title: "Amplitude incomplète", detail: `Le ${P.joint} n’atteint pas toute l’amplitude du mouvement. Si c’est confortable, cherche à aller un peu plus loin, de façon contrôlée.`, evidence: `Angle du ${P.joint} au point clé : ${r0(medPeak)}° (médiane), repère : ${P.invert ? "≥" : "≤"} ${g.peak}°`, moments: reps.map((r) => r.bottom), confidence: conf });
  }
  if (g.end !== undefined) {
    const medEnd = median(ends);
    if (medEnd < g.end) obs.push({ id: `${id}_end_partial`, kind: "improve", title: "Retour incomplet", detail: `Entre deux répétitions, le ${P.joint} ne revient pas complètement en extension.`, evidence: `Angle du ${P.joint} en position de départ : ${r0(medEnd)}° (médiane)`, moments: reps.map((r) => r.start), confidence: conf });
  }
  if (reps.length >= 3) {
    const spread = std(peaks);
    obs.push(spread > T.consistency.angleSpread
      ? { id: `${id}_irregular`, kind: "improve", title: "Amplitude irrégulière", detail: "L’amplitude varie d’une répétition à l’autre.", evidence: `Écart-type : ${r1(spread)}°`, moments: [], confidence: conf }
      : { id: `${id}_regular`, kind: "strength", title: "Répétitions régulières", detail: "L’amplitude reste stable d’une répétition à l’autre.", evidence: `Écart-type : ${r1(spread)}°`, moments: [], confidence: conf });
    if (std(durs) > T.consistency.durationSpread) obs.push({ id: `${id}_tempo`, kind: "info", title: "Rythme variable", detail: "La durée des répétitions change au cours de la série.", evidence: `Durées : ${durs.map((d) => r1(d) + " s").join(" · ")}`, moments: [], confidence: conf });
  }

  return {
    ...base,
    status: "uncertain", // experimental: never presented as a fully reliable result
    rejection: undefined,
    exercise: id,
    exerciseConfidence: 0.5,
    side,
    reps,
    series,
    summary: { repCount: reps.length, avgMinAngle: r1(mean(peaks)), minAngleSpread: reps.length > 1 ? r1(std(peaks)) : null, avgRepDuration: r1(mean(durs)), repDurationSpread: reps.length > 1 ? r1(std(durs)) : null, avgSecondary: null },
    observations: obs,
  };
}
