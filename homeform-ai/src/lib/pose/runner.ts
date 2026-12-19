"use client";
/**
 * On-device pose extraction with MediaPipe PoseLandmarker (BlazePose, 33 landmarks).
 * The video never leaves the browser: frames are decoded locally, landmarks are extracted
 * locally and only the numeric results are kept.
 *
 * Robustness rules (each one fixes a real failure seen in testing):
 * - WebKit (Safari, every iOS browser) loses the WebGL context used by the GPU delegate and the
 *   WASM runtime then aborts mid-analysis ("RuntimeError: Aborted()"). WebKit therefore uses the
 *   CPU delegate; elsewhere the GPU delegate is smoke-tested before use and any runtime crash
 *   switches to CPU and restarts the extraction once.
 * - Sampling must not depend on device speed: the video is played with an adaptive playback rate
 *   so that a pose is extracted roughly every 1/15 s of VIDEO time, whatever the inference cost.
 * - If playback is refused or stalls (iOS Low Power Mode, tab in background), extraction falls
 *   back to frame-by-frame seeking.
 */
import type { PoseLandmarker as PL } from "@mediapipe/tasks-vision";
import type { PoseFrame, VideoMeta } from "@/lib/analysis/types";
import { THRESHOLDS } from "@/lib/analysis/thresholds";
import type { Landmark } from "@/lib/analysis/types";
import { loadMoveNet, MoveNetEngine } from "./movenet";

const MODEL_URL = "/models/pose_landmarker_full.task";
const WASM_URL = "/mediapipe/wasm";
/** Target spacing between analysed frames, in seconds of video. */
const STEP = 1 / 15;
/** Longest side of the image handed to the model (BlazePose works at 256 px internally). */
const MAX_SIDE = 640;
const STALL_MS = 8000;

export type PoseErrorCode = "no_webgl" | "unsupported_format" | "model_load" | "decode" | "too_long" | "too_short" | "timeout" | "engine";

const ERRORS: Record<PoseErrorCode, { message: string; advice: string }> = {
  no_webgl: {
    message: "Aucun moteur d'analyse n'a pu démarrer sur ce navigateur.",
    advice: "Ni l'accélération graphique (WebGL) ni le moteur de secours (WebAssembly) ne sont disponibles ici. Mets ton navigateur à jour ou essaie depuis ton téléphone.",
  },
  unsupported_format: {
    message: "Ce navigateur ne sait pas lire ce format vidéo.",
    advice: "Ouvre la page dans Safari ou Chrome à jour, ou exporte la vidéo en MP4 (H.264). Sur iPhone : Réglages › Appareil photo › Formats › « Le plus compatible ».",
  },
  model_load: {
    message: "Le moteur d'analyse n'a pas pu être téléchargé.",
    advice: "Vérifie ta connexion (environ 25 Mo à télécharger la première fois, ensuite c'est instantané) puis réessaie.",
  },
  decode: {
    message: "La vidéo n'a pas pu être lue jusqu'au bout.",
    advice: "Le fichier est peut-être incomplet ou endommagé. Réessaie avec une autre vidéo, ou réexporte-la depuis l'app Photos.",
  },
  too_long: {
    message: `La vidéo est trop longue (maximum ${THRESHOLDS.video.maxDuration} s).`,
    advice: "Coupe-la dans l'app Photos (Modifier) pour ne garder qu'une série de 3 à 10 répétitions.",
  },
  too_short: {
    message: `La vidéo est trop courte (minimum ${THRESHOLDS.video.minDuration} s).`,
    advice: "Filme une série complète de 3 à 10 répétitions.",
  },
  timeout: {
    message: "Le traitement s'est interrompu.",
    advice: "Garde cet onglet ouvert et l'écran allumé pendant l'analyse, puis réessaie.",
  },
  engine: {
    message: "Le moteur d'analyse a rencontré un problème sur cet appareil.",
    advice: "Recharge la page et réessaie. Si cela persiste, utilise Safari ou Chrome à jour.",
  },
};

export class PoseError extends Error {
  advice: string;
  constructor(public code: PoseErrorCode, detail?: string) {
    super(detail ? `${ERRORS[code].message.replace(/\.$/, "")} (${detail}).` : ERRORS[code].message);
    this.advice = ERRORS[code].advice;
  }
}

/* ------------------------------------------------------------------ landmarker */

type Delegate = "GPU" | "CPU";
const GPU_FLAG = "hf:pose-gpu-broken";
const landmarkers: Partial<Record<Delegate, Promise<PL>>> = {};
let modelBytes: Promise<Uint8Array> | null = null;
let modelProgress: ((f: number) => void) | null = null;

/** VIDEO mode needs strictly increasing timestamps across ALL calls (live preview + file analysis). */
let lastTs = 0;
function nextTs(desired: number) { lastTs = Math.max(lastTs + 1, Math.round(desired)); return lastTs; }

/** MediaPipe feeds every frame through WebGL, whatever the delegate: check it really draws. */
let webglOk: boolean | null = null;
export function webglWorks(): boolean {
  if (webglOk !== null) return webglOk;
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 2;
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return (webglOk = false);
    gl.clearColor(0, 1, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const px = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    webglOk = !gl.isContextLost() && px[1] > 200;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch { webglOk = false; }
  return webglOk;
}

function isWebKit() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const iOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return iOS || (/Safari\//.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android/.test(ua));
}
function gpuAllowed() {
  if (isWebKit()) return false;
  try { return sessionStorage.getItem(GPU_FLAG) !== "1"; } catch { return true; }
}
/** Called when the GPU delegate crashed: every later run on this tab uses the CPU delegate. */
export function markGpuBroken() {
  try { sessionStorage.setItem(GPU_FLAG, "1"); } catch { /* private mode */ }
  const p = landmarkers.GPU;
  delete landmarkers.GPU;
  p?.then((l) => { try { l.close(); } catch { /* already dead */ } }).catch(() => {});
}
export function currentDelegate(): Delegate { return gpuAllowed() ? "GPU" : "CPU"; }

function fetchModel(): Promise<Uint8Array> {
  if (!modelBytes) {
    modelBytes = (async () => {
      const res = await fetch(MODEL_URL);
      if (!res.ok || !res.body) throw new Error(`model HTTP ${res.status}`);
      const total = Number(res.headers.get("content-length")) || 9_400_000;
      const reader = res.body.getReader();
      const parts: Uint8Array[] = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        got += value.length;
        modelProgress?.(Math.min(0.99, got / total));
      }
      const out = new Uint8Array(got);
      let o = 0;
      for (const p of parts) { out.set(p, o); o += p.length; }
      return out;
    })().catch((e) => { modelBytes = null; throw e; });
  }
  return modelBytes;
}

async function create(delegate: Delegate): Promise<PL> {
  const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
  const [fileset, bytes] = await Promise.all([FilesetResolver.forVisionTasks(WASM_URL), fetchModel()]);
  const lmk = await PoseLandmarker.createFromOptions(fileset, {
    baseOptions: { modelAssetBuffer: bytes, delegate },
    runningMode: "VIDEO",
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
  if (delegate === "GPU") {
    // The GPU graph only starts on the first detection: smoke-test it before trusting it.
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    c.getContext("2d")?.fillRect(0, 0, 64, 64);
    try { lmk.detectForVideo(c, nextTs(performance.now())); } catch (e) { try { lmk.close(); } catch { /* dead */ } throw e; }
  }
  return lmk;
}

/** Ready-to-use landmarker. GPU when it works on this browser, CPU otherwise. */
export function getLandmarker(onProgress?: (f: number) => void): Promise<PL> {
  if (!webglWorks()) return Promise.reject(new PoseError("no_webgl"));
  modelProgress = onProgress ?? null;
  const d = currentDelegate();
  if (!landmarkers[d]) {
    landmarkers[d] = create(d).catch(async (e) => {
      delete landmarkers[d];
      if (d === "GPU") {
        console.warn("[muscleglow] GPU pose delegate unavailable, using CPU", e);
        markGpuBroken();
        return getLandmarker(onProgress);
      }
      throw e;
    });
  }
  return landmarkers[d]!;
}

/* ------------------------------------------------------------------ engines */

export type EngineKind = "mediapipe-gpu" | "mediapipe-cpu" | "movenet-wasm";
/** A pose detector, whatever the technology behind it. */
export interface PoseEngine {
  kind: EngineKind;
  /** `ts` in ms, increasing within one video/stream */
  detect(src: HTMLCanvasElement | HTMLVideoElement, ts: number): Landmark[] | null;
  reset(): void;
}

const MP_FLAG = "hf:pose-mediapipe-broken";
function mediapipeAllowed() {
  if (!webglWorks()) return false;
  try { return sessionStorage.getItem(MP_FLAG) !== "1"; } catch { return true; }
}
/** MediaPipe crashed even on CPU (its input path still needs WebGL): use the WebAssembly engine. */
export function markMediapipeBroken() {
  try { sessionStorage.setItem(MP_FLAG, "1"); } catch { /* private mode */ }
  const p = landmarkers.CPU; delete landmarkers.CPU;
  p?.then((l) => { try { l.close(); } catch { /* dead */ } }).catch(() => {});
}

function mediapipeEngine(lmk: PL, kind: EngineKind): PoseEngine {
  return {
    kind,
    detect(src, ts) {
      const res = lmk.detectForVideo(src, nextTs(ts));
      const lm = res.landmarks?.[0];
      return lm ? lm.map((p) => ({ x: p.x, y: p.y, z: p.z, visibility: p.visibility ?? 0 })) : null;
    },
    reset() { /* stateless between calls except timestamps */ },
  };
}

/** Which engine this device will use (for display and analytics). */
export function plannedEngine(): EngineKind {
  if (!mediapipeAllowed()) return "movenet-wasm";
  return currentDelegate() === "GPU" ? "mediapipe-gpu" : "mediapipe-cpu";
}

/**
 * Best available engine: MediaPipe on GPU, MediaPipe on CPU, then MoveNet on WebAssembly
 * (no graphics acceleration needed). Each failure moves to the next option automatically.
 */
export async function getEngine(onProgress?: (f: number) => void): Promise<PoseEngine> {
  if (mediapipeAllowed()) {
    try {
      const lmk = await getLandmarker(onProgress);
      return mediapipeEngine(lmk, currentDelegate() === "GPU" ? "mediapipe-gpu" : "mediapipe-cpu");
    } catch (e) {
      console.warn("[muscleglow] MediaPipe unavailable, switching to the WebAssembly engine", e);
      markMediapipeBroken();
    }
  }
  try {
    onProgress?.(0.2);
    const { tf, model } = await loadMoveNet();
    onProgress?.(1);
    return new MoveNetEngine(tf, model);
  } catch (e) {
    console.error("[muscleglow] WebAssembly pose engine failed to load", e);
    throw new PoseError(typeof WebAssembly === "undefined" ? "no_webgl" : "model_load");
  }
}

/** One detection on the current frame of a playing <video> (live camera preview). */
export function detectLive(engine: PoseEngine, video: HTMLVideoElement) {
  return engine.detect(video, performance.now());
}

/* ------------------------------------------------------------------ video */

const waitEvent = (el: EventTarget, ok: string, ms: number) =>
  new Promise<boolean>((resolve) => {
    const t = setTimeout(() => { el.removeEventListener(ok, h); resolve(false); }, ms);
    const h = () => { clearTimeout(t); el.removeEventListener(ok, h); resolve(true); };
    el.addEventListener(ok, h);
  });

/** Loads metadata only (iOS does not preload media data without a user gesture). */
export function loadVideo(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const v = document.createElement("video");
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.preload = "auto";
    v.src = src;
    const t = setTimeout(() => reject(new PoseError("decode", "délai de lecture dépassé")), 20000);
    v.onloadedmetadata = () => { clearTimeout(t); v.onerror = null; resolve(v); };
    v.onerror = () => {
      clearTimeout(t);
      const code = v.error?.code;
      reject(new PoseError(code === 4 ? "unsupported_format" : "decode"));
    };
  });
}

/** MediaRecorder WebM files report an infinite duration until the end has been seen. */
async function resolveDuration(v: HTMLVideoElement): Promise<number | null> {
  if (Number.isFinite(v.duration) && v.duration > 0) return v.duration;
  v.currentTime = 1e7;
  await waitEvent(v, "seeked", 4000);
  const d = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : null;
  v.currentTime = 0;
  await waitEvent(v, "seeked", 2000);
  return d;
}

export interface ExtractProgress { done: number; total: number; stage: "model" | "frames" }

type RVFC = (cb: (now: number, meta: { mediaTime: number }) => void) => number;

class FrameSampler {
  frames: PoseFrame[] = [];
  private canvas = document.createElement("canvas");
  private ctx: CanvasRenderingContext2D;
  private luma = document.createElement("canvas");
  private lctx: CanvasRenderingContext2D | null;
  private tsBase = lastTs + 1;
  /** Exponential moving average of the cost of one frame (ms). */
  cost = 60;
  lastCost = 60;
  constructor(private engine: PoseEngine, private video: HTMLVideoElement) {
    const s = Math.min(1, MAX_SIDE / Math.max(video.videoWidth, video.videoHeight, 1));
    this.canvas.width = Math.max(1, Math.round(video.videoWidth * s));
    this.canvas.height = Math.max(1, Math.round(video.videoHeight * s));
    this.ctx = this.canvas.getContext("2d", { alpha: false })!;
    this.luma.width = 48;
    this.luma.height = Math.max(1, Math.round((48 * this.canvas.height) / this.canvas.width));
    this.lctx = this.luma.getContext("2d", { willReadFrequently: true });
  }
  get last() { return this.frames.length ? this.frames[this.frames.length - 1].t : -Infinity; }
  sample(t: number) {
    const t0 = performance.now();
    this.ctx.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
    const lm = this.engine.detect(this.canvas, this.tsBase + t * 1000);
    let luma: number | undefined;
    if (this.lctx && this.frames.length % 5 === 0) {
      this.lctx.drawImage(this.canvas, 0, 0, this.luma.width, this.luma.height);
      const d = this.lctx.getImageData(0, 0, this.luma.width, this.luma.height).data;
      let s = 0;
      for (let k = 0; k < d.length; k += 4) s += 0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2];
      luma = s / (d.length / 4);
    }
    this.frames.push({ t, luma, landmarks: lm });
    this.lastCost = performance.now() - t0;
    this.cost = this.cost * 0.8 + this.lastCost * 0.2;
  }
}

/** Above this per-frame cost, real-time playback cannot sample densely enough: seek frame by frame instead. */
const MAX_PLAYBACK_COST = 150;

/**
 * Real-time decode with an adaptive playback rate. Resolves false if playback is refused or stalls:
 * the caller then continues frame by frame from the last analysed frame.
 */
function extractByPlayback(s: FrameSampler, v: HTMLVideoElement, duration: number, report: (t: number) => void, signal?: AbortSignal) {
  const rvfc = (v as unknown as { requestVideoFrameCallback?: RVFC }).requestVideoFrameCallback?.bind(v);
  if (!rvfc) return Promise.resolve(false);
  return new Promise<boolean>((resolve, reject) => {
    let done = false, lastFrameAt = performance.now();
    const finish = (r: boolean | Error) => {
      if (done) return;
      done = true;
      clearInterval(watchdog);
      document.removeEventListener("visibilitychange", onVis);
      v.pause();
      if (r instanceof Error) reject(r); else resolve(r);
    };
    const adapt = () => {
      // keep ≈ STEP seconds of video between two analysed frames
      const rate = Math.max(0.1, Math.min(1, (STEP * 1000) / Math.max(1, s.cost * 1.15)));
      if (Math.abs(v.playbackRate - rate) > 0.05) v.playbackRate = rate;
    };
    const onFrame = (_now: number, meta: { mediaTime: number }) => {
      if (done) return;
      if (signal?.aborted) return finish(new DOMException("aborted", "AbortError"));
      lastFrameAt = performance.now();
      const t = meta.mediaTime;
      if (t - s.last >= STEP * 0.9) {
        try { s.sample(t); } catch (e) { return finish(e as Error); }
        adapt();
        report(t);
      }
      if (duration && t >= duration - 0.02) return setTimeout(() => finish(true), 30);
      rvfc(onFrame);
    };
    const onVis = () => { if (!document.hidden && !done && v.paused) { lastFrameAt = performance.now(); v.play().catch(() => {}); } };
    document.addEventListener("visibilitychange", onVis);
    const watchdog = setInterval(() => {
      if (document.hidden) { lastFrameAt = performance.now(); return; }
      if (performance.now() - lastFrameAt > STALL_MS) finish(false);
    }, 1000);
    v.addEventListener("ended", () => setTimeout(() => finish(true), 60), { once: true });
    v.addEventListener("error", () => finish(new PoseError("decode")), { once: true });
    rvfc(onFrame);
    v.playbackRate = Math.max(0.1, Math.min(1, (STEP * 1000) / (s.cost * 1.15)));
    v.play().catch(() => finish(false));
  });
}

/** Seeks to t and waits until the frame is decoded. */
async function seekTo(v: HTMLVideoElement, t: number) {
  if (Math.abs(v.currentTime - t) < 1e-4 && v.readyState >= 2) return true;
  v.currentTime = t;
  return waitEvent(v, "seeked", 4000);
}

/** Frame-by-frame seeking at a fixed rate, continuing after the last analysed frame. Deterministic, any device speed. */
async function extractBySeeking(s: FrameSampler, v: HTMLVideoElement, duration: number, report: (t: number) => void, signal?: AbortSignal) {
  const step = 1 / 12;
  let misses = 0;
  for (let t = Math.max(0, s.last + step); t < duration - 0.02; t += step) {
    if (signal?.aborted) throw new DOMException("aborted", "AbortError");
    if (document.hidden) { await waitEvent(document, "visibilitychange", 600000); }
    // a seek that never completes means the data is missing (truncated or damaged file)
    if (!(await seekTo(v, t))) { if (++misses >= 2) throw new PoseError("decode", "fichier incomplet ou endommagé"); continue; }
    s.sample(v.currentTime);
    report(v.currentTime);
    await new Promise((r) => setTimeout(r, 0)); // let the UI paint the real progress
  }
}

async function runOnce(src: string, engine: PoseEngine, onProgress: (p: ExtractProgress) => void, signal?: AbortSignal) {
  const video = await loadVideo(src);
  // keep it in the DOM (invisible) so mobile browsers keep decoding
  Object.assign(video.style, { position: "fixed", left: "0", top: "0", width: "2px", height: "2px", opacity: "0", pointerEvents: "none" });
  document.body.appendChild(video);
  try {
    const duration = await resolveDuration(video);
    if (duration !== null && duration > THRESHOLDS.video.maxDuration + 0.5) throw new PoseError("too_long", `${Math.round(duration)} s`);
    if (duration !== null && duration < THRESHOLDS.video.minDuration - 0.2) throw new PoseError("too_short", `${duration.toFixed(1)} s`);
    if (!video.videoWidth || !video.videoHeight) {
      // some browsers expose dimensions only once the first frame is decoded
      video.currentTime = 0.001;
      await waitEvent(video, "loadeddata", 5000);
      if (!video.videoWidth) throw new PoseError("unsupported_format", "aucune image vidéo");
    }
    const total = duration ?? 60;
    const report = (t: number) => onProgress({ done: Math.min(t, total), total, stage: "frames" });
    report(0);
    engine.reset();
    const sampler = new FrameSampler(engine, video);
    // Measure the real cost of one frame on this device (2nd frame: the 1st one includes warm-up).
    for (const t of [0, STEP]) {
      if (!(await seekTo(video, t))) throw new PoseError("decode", "lecture impossible");
      sampler.sample(video.currentTime);
    }
    sampler.cost = sampler.lastCost;
    const usePlayback = sampler.cost <= MAX_PLAYBACK_COST;
    const played = usePlayback && (await extractByPlayback(sampler, video, duration ?? 0, report, signal));
    if (!played) await extractBySeeking(sampler, video, duration ?? 30, report, signal);
    const frames = sampler.frames;
    if (!frames.length) throw new PoseError("decode", "aucune image analysée");
    const meta: VideoMeta = { width: video.videoWidth, height: video.videoHeight, duration: duration ?? frames[frames.length - 1].t };
    console.info(`[muscleglow] ${frames.length} frames analysed (${(frames.length / Math.max(0.1, meta.duration)).toFixed(1)}/s of video, ${engine.kind}, ${played ? "playback" : "seek"}, ${Math.round(sampler.cost)} ms/frame)`);
    return { frames, meta };
  } finally {
    video.pause();
    video.remove();
    video.removeAttribute("src");
    video.load();
  }
}

export async function extractPoses(
  src: string,
  onProgress: (p: ExtractProgress) => void,
  signal?: AbortSignal,
): Promise<{ frames: PoseFrame[]; meta: VideoMeta; engine: EngineKind }> {
  // up to 3 engines: MediaPipe GPU -> MediaPipe CPU -> MoveNet WebAssembly
  for (let attempt = 0; attempt < 3; attempt++) {
    onProgress({ done: 0, total: 1, stage: "model" });
    const engine = await getEngine((f) => onProgress({ done: f, total: 1, stage: "model" }));
    try {
      return { ...(await runOnce(src, engine, onProgress, signal)), engine: engine.kind };
    } catch (e) {
      if (e instanceof PoseError || (e as Error).name === "AbortError") throw e;
      // The runtime crashed (typically WebGL context lost): fall back to the next engine.
      console.error(`[muscleglow] pose engine crashed (${engine.kind})`, e);
      if (engine.kind === "mediapipe-gpu") markGpuBroken();
      else if (engine.kind === "mediapipe-cpu") markMediapipeBroken();
      else throw new PoseError("engine");
    }
  }
  throw new PoseError("engine");
}
