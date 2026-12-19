// Copies the pose-estimation runtimes into /public so they run fully on-device, with no
// third-party CDN at runtime. Runs on postinstall (locally and on Vercel).
// - MediaPipe (WebGL / GPU or CPU delegate)
// - TensorFlow.js WebAssembly backend (fallback for devices without working WebGL)
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
const jobs = [
  ["node_modules/@mediapipe/tasks-vision/wasm", "public/mediapipe/wasm", ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]],
  ["node_modules/@tensorflow/tfjs-backend-wasm/dist", "public/tfjs", ["tfjs-backend-wasm.wasm", "tfjs-backend-wasm-simd.wasm", "tfjs-backend-wasm-threaded-simd.wasm"]],
];
for (const [src, dest, files] of jobs) {
  if (!existsSync(src)) continue;
  mkdirSync(dest, { recursive: true });
  for (const f of files) copyFileSync(`${src}/${f}`, `${dest}/${f}`);
  console.log("[muscleglow] copied", files.length, "files to", dest);
}
