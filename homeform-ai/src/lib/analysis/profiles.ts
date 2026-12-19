/**
 * Movement profiles: one entry per analysable movement.
 * - "squat" and "pushup" use the original, validated engine (analyze.ts), unchanged.
 * - The others use the generic engine (generic.ts) and are EXPERIMENTAL until validated on a set of
 *   real videos and by sports professionals. The app always labels them as such.
 */
import { L, type Side } from "./landmarks.ts";

export type CoreExerciseId = "squat" | "pushup";
export type MotionId = "lunge" | "bridge" | "curl" | "press" | "pullup" | "lateral-raise";
export type AnalysisId = CoreExerciseId | MotionId;

type Triple = [number, number, number];
const side = (s: Side) => (s === "left"
  ? { sh: L.leftShoulder, el: L.leftElbow, wr: L.leftWrist, hip: L.leftHip, kn: L.leftKnee, an: L.leftAnkle }
  : { sh: L.rightShoulder, el: L.rightElbow, wr: L.rightWrist, hip: L.rightHip, kn: L.rightKnee, an: L.rightAnkle });

export interface MotionProfile {
  id: AnalysisId;
  label: string;
  /** joint name shown next to angles */
  joint: string;
  /** primary angle joints for a side */
  joints: (s: Side) => Triple;
  /** true when a repetition starts at the SMALL angle (bridge, press, raise) */
  invert: boolean;
  /** min angle range for a rep to count (deg) */
  minRange: number;
  /** "upright" | "horizontal" | "hanging" | "any": posture check before counting */
  posture: "upright" | "horizontal" | "lying" | "hanging" | "any";
  /** use the most bent of both sides (lunges alternate legs) */
  bothSides?: boolean;
  camera: string;
  framing: string;
  experimental: boolean;
  /** thresholds for observations, in degrees of the primary angle */
  good?: { peak?: number; end?: number };
}

export const PROFILES: Record<AnalysisId, MotionProfile> = {
  squat: { id: "squat", label: "Squat au poids du corps", joint: "genou", joints: (s) => { const j = side(s); return [j.hip, j.kn, j.an]; }, invert: false, minRange: 30, posture: "upright", camera: "De profil, à hauteur de hanche, à 2–3 m.", framing: "De la tête aux pieds, bras compris, pendant toute la série.", experimental: false },
  pushup: { id: "pushup", label: "Pompes", joint: "coude", joints: (s) => { const j = side(s); return [j.sh, j.el, j.wr]; }, invert: false, minRange: 30, posture: "horizontal", camera: "De profil, au ras du sol, à 2–3 m.", framing: "De la tête aux pieds, mains comprises : place-toi en travers de l’image (format paysage conseillé).", experimental: false },
  lunge: { id: "lunge", label: "Fentes", joint: "genou", joints: (s) => { const j = side(s); return [j.hip, j.kn, j.an]; }, invert: false, minRange: 30, posture: "upright", bothSides: true, camera: "De profil, à hauteur de hanche, à 2–3 m.", framing: "Corps entier, y compris le pied arrière.", experimental: true, good: { peak: 100 } },
  bridge: { id: "bridge", label: "Pont fessier / hip thrust", joint: "hanche", joints: (s) => { const j = side(s); return [j.sh, j.hip, j.kn]; }, invert: true, minRange: 25, posture: "lying", camera: "De profil, au ras du sol, à 2 m.", framing: "Des épaules aux pieds, au sol.", experimental: true, good: { peak: 165 } },
  curl: { id: "curl", label: "Curl biceps", joint: "coude", joints: (s) => { const j = side(s); return [j.sh, j.el, j.wr]; }, invert: false, minRange: 50, posture: "upright", camera: "De profil, à hauteur de poitrine, à 2 m.", framing: "Le haut du corps et les hanches, bras visibles.", experimental: true, good: { peak: 60, end: 150 } },
  press: { id: "press", label: "Développé épaules", joint: "coude", joints: (s) => { const j = side(s); return [j.sh, j.el, j.wr]; }, invert: true, minRange: 50, posture: "upright", camera: "De profil, à hauteur de poitrine, à 2–3 m.", framing: "Le corps entier, mains au-dessus de la tête comprises.", experimental: true, good: { peak: 160 } },
  pullup: { id: "pullup", label: "Tractions", joint: "coude", joints: (s) => { const j = side(s); return [j.sh, j.el, j.wr]; }, invert: false, minRange: 50, posture: "hanging", camera: "De profil ou de face, à 3 m, légèrement en contrebas.", framing: "La barre, les mains et le corps entier.", experimental: true, good: { peak: 90, end: 150 } },
  "lateral-raise": { id: "lateral-raise", label: "Élévations latérales", joint: "épaule", joints: (s) => { const j = side(s); return [j.hip, j.sh, j.el]; }, invert: true, minRange: 40, posture: "upright", camera: "De face, à hauteur de poitrine, à 2–3 m.", framing: "Le haut du corps, bras tendus compris.", experimental: true, good: { peak: 80 } },
};

export const profileOf = (id: AnalysisId | null | undefined) => (id ? PROFILES[id] : undefined);
export const isGeneric = (id: AnalysisId | null | undefined): id is MotionId => !!id && id !== "squat" && id !== "pushup";
export const EXERCISE_LABEL = Object.fromEntries(Object.values(PROFILES).map((p) => [p.id, p.label])) as Record<AnalysisId, string>;
