"use client";
/**
 * Fallback pose engine for devices WITHOUT working WebGL (old GPUs, some Safari setups, locked-down
 * browsers): Google MoveNet SinglePose Lightning (Apache-2.0) run by TensorFlow.js on the
 * WebAssembly backend — pure CPU, no graphics acceleration needed. Frames are read with a 2D canvas.
 * Runs on-device: the video never leaves the browser.
 *
 * MoveNet returns 17 COCO keypoints; they are mapped onto the BlazePose 33-landmark layout used by
 * the analysis engine (every joint the analysis relies on exists in both models). Missing BlazePose
 * points (heels, toes, hands…) get visibility 0 and are ignored by the analysis.
 */
import type { Landmark } from "@/lib/analysis/types";

const MODEL_URL = "/models/movenet-lightning/model.json";
const INPUT = 192;
/** COCO index -> BlazePose index */
const MAP: [number, number][] = [[0, 0], [1, 2], [2, 5], [3, 7], [4, 8], [5, 11], [6, 12], [7, 13], [8, 14], [9, 15], [10, 16], [11, 23], [12, 24], [13, 25], [14, 26], [15, 27], [16, 28]];
/**
 * MoveNet's recommended keypoint threshold is 0.3 where BlazePose uses ~0.5: scores are rescaled
 * so that the analysis keeps one visibility threshold for both engines.
 */
const toVisibility = (s: number) => Math.max(0, Math.min(1, s / 0.6));

type TF = typeof import("@tensorflow/tfjs-core");
type GraphModel = import("@tensorflow/tfjs-converter").GraphModel;

let loading: Promise<{ tf: TF; model: GraphModel }> | null = null;

export function loadMoveNet(): Promise<{ tf: TF; model: GraphModel }> {
  if (!loading) {
    loading = (async () => {
      const tf = await import("@tensorflow/tfjs-core");
      const wasm = await import("@tensorflow/tfjs-backend-wasm");
      const { loadGraphModel } = await import("@tensorflow/tfjs-converter");
      wasm.setWasmPaths("/tfjs/");
      await tf.setBackend("wasm");
      await tf.ready();
      const model = await loadGraphModel(MODEL_URL);
      // warm-up so that the first real frame is not slow
      tf.tidy(() => { (model.execute(tf.zeros([1, INPUT, INPUT, 3], "int32")) as import("@tensorflow/tfjs-core").Tensor).dataSync(); });
      return { tf, model };
    })().catch((e) => { loading = null; throw e; });
  }
  return loading;
}

/** Region of the frame fed to the model, tracked from one frame to the next (normalised, square in pixels). */
interface Crop { x: number; y: number; w: number; h: number }

export class MoveNetEngine {
  readonly kind = "movenet-wasm" as const;
  private canvas = document.createElement("canvas");
  private ctx: CanvasRenderingContext2D;
  private crop: Crop | null = null;
  constructor(private tf: TF, private model: GraphModel) {
    this.canvas.width = this.canvas.height = INPUT;
    this.ctx = this.canvas.getContext("2d", { willReadFrequently: true })!;
  }

  private fullCrop(W: number, H: number): Crop {
    // letterbox: square of side max(W,H), centred
    const s = Math.max(W, H);
    return { x: (W - s) / 2 / W, y: (H - s) / 2 / H, w: s / W, h: s / H };
  }

  detect(source: CanvasImageSource & { width?: number; height?: number; videoWidth?: number; videoHeight?: number }): Landmark[] | null {
    const W = (source as HTMLVideoElement).videoWidth || (source as HTMLCanvasElement).width;
    const H = (source as HTMLVideoElement).videoHeight || (source as HTMLCanvasElement).height;
    if (!W || !H) return null;
    let res = this.run(source, W, H, this.crop ?? this.fullCrop(W, H));
    if (this.crop && (!res || res.score < 0.25)) { this.crop = null; res = this.run(source, W, H, this.fullCrop(W, H)); }
    if (!res || res.score < 0.2) { this.crop = null; return null; }
    this.crop = this.nextCrop(res.lm, W, H);
    return res.lm;
  }

  private run(source: CanvasImageSource, W: number, H: number, c: Crop) {
    const { tf, model, ctx } = this;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, INPUT, INPUT);
    // draw the crop region of the frame into the 192x192 input (regions outside the frame stay black)
    const sx = c.x * W, sy = c.y * H, sw = c.w * W, sh = c.h * H;
    const ix = Math.max(0, sx), iy = Math.max(0, sy), iw = Math.min(W, sx + sw) - ix, ih = Math.min(H, sy + sh) - iy;
    if (iw <= 0 || ih <= 0) return null;
    ctx.drawImage(source, ix, iy, iw, ih, ((ix - sx) / sw) * INPUT, ((iy - sy) / sh) * INPUT, (iw / sw) * INPUT, (ih / sh) * INPUT);
    const out = tf.tidy(() => {
      const img = tf.expandDims(tf.browser.fromPixels(this.canvas), 0); // int32 [1,192,192,3]
      return (model.execute(img) as import("@tensorflow/tfjs-core").Tensor).dataSync() as Float32Array;
    });
    // out: [1,1,17,3] -> (y, x, score) in crop coordinates
    const lm: Landmark[] = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 }));
    let total = 0;
    for (const [coco, bp] of MAP) {
      const y = out[coco * 3], x = out[coco * 3 + 1], s = out[coco * 3 + 2];
      lm[bp] = { x: c.x + x * c.w, y: c.y + y * c.h, z: 0, visibility: toVisibility(s) };
      total += s;
    }
    // feet points: placed at the ankles, invisible (drawing helpers skip them)
    for (const [bp, from] of [[29, 27], [31, 27], [30, 28], [32, 28]] as const) lm[bp] = { ...lm[from], visibility: 0 };
    return { lm, score: total / MAP.length };
  }

  /** Square crop around the detected body, with margin, for the next frame. */
  private nextCrop(lm: Landmark[], W: number, H: number): Crop | null {
    const pts = MAP.map(([, bp]) => lm[bp]).filter((p) => p.visibility > 0.5);
    if (pts.length < 6) return null;
    const xs = pts.map((p) => p.x * W), ys = pts.map((p) => p.y * H);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const side = Math.min(Math.max(W, H), Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 1.6, );
    const s = Math.max(side, Math.min(W, H) * 0.5);
    return { x: (cx - s / 2) / W, y: (cy - s / 2) / H, w: s / W, h: s / H };
  }

  reset() { this.crop = null; }
  close() { /* model is shared and kept for the next analysis */ }
}
