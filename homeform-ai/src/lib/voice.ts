"use client";
/**
 * Optional voice coach using the browser's built-in speech synthesis (Web Speech API).
 * Free, runs on the device, no external service. Off by default; the choice is saved locally.
 * The most natural French voice available on the device is preferred (Premium/Enhanced/Natural voices
 * on Apple and Microsoft, Google voices on Chrome).
 */
const KEY = "hf:voice";
type Listener = (on: boolean) => void;
const listeners = new Set<Listener>();

export const voiceSupported = () => typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
export function voiceEnabled() { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } }
export function setVoiceEnabled(on: boolean) {
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* */ }
  if (!on && voiceSupported()) window.speechSynthesis.cancel();
  listeners.forEach((l) => l(on));
}
export function onVoiceChange(l: Listener) { listeners.add(l); return () => { listeners.delete(l); }; }

let cached: SpeechSynthesisVoice | null | undefined;
function pickVoice(): SpeechSynthesisVoice | null {
  if (cached !== undefined && cached) return cached;
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith("fr"));
  if (!all.length) return null;
  const score = (v: SpeechSynthesisVoice) =>
    (/premium|enhanced|natural|neural|online/i.test(v.name) ? 10 : 0) + (/google/i.test(v.name) ? 6 : 0) +
    (/amélie|amelie|thomas|audrey|aurélie|denise|henri|eloise|vivienne|remy/i.test(v.name) ? 4 : 0) + (v.lang === "fr-FR" ? 2 : 0) + (v.localService ? 1 : 0);
  cached = [...all].sort((a, b) => score(b) - score(a))[0] ?? null;
  return cached;
}

/** Speaks `text` if the voice coach is enabled (or `force`). Interrupts the previous sentence. */
export function speak(text: string, { force = false } = {}) {
  if (!voiceSupported() || (!force && !voiceEnabled())) return;
  const synth = window.speechSynthesis;
  const run = () => {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = v?.lang ?? "fr-FR";
    u.rate = 1.02;
    u.pitch = 1;
    synth.speak(u);
  };
  if (!synth.getVoices().length) { synth.addEventListener("voiceschanged", run, { once: true }); setTimeout(run, 400); } else run();
}

export const stopVoice = () => { if (voiceSupported()) window.speechSynthesis.cancel(); };

/** Coach lines (short, motivating, never medical). */
export const COACH = {
  ready: "Ton programme est prêt, on commence ?",
  warmup: "On commence par l’échauffement. Prends ton temps, mobilise bien les articulations.",
  start: (name: string) => `C’est parti pour ${name}.`,
  set: (n: number, total: number) => `Série ${n} sur ${total}.`,
  rest: "Prends quelques secondes pour récupérer.",
  restEnd: "Repos terminé. On y retourne.",
  firstDone: "Excellent travail, tu viens de terminer ton premier exercice.",
  next: (name: string) => `Exercice suivant : ${name}.`,
  paused: "Séance en pause. Reprends quand tu es prêt.",
  done: "Séance terminée. Bravo, chaque séance compte.",
  halfway: "Tu es à mi-parcours, continue comme ça.",
};
