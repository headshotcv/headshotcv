"use client";
import { useCallback, useRef, useState } from "react";
import { analyze } from "@/lib/analysis/analyze";
import type { AnalysisResult, ExerciseId, PoseFrame } from "@/lib/analysis/types";
import { REJECTION_TEXT } from "@/lib/analysis/quality";
import { extractPoses, PoseError } from "@/lib/pose/runner";
import { track } from "@/lib/analytics";

export type JobState =
  | { phase: "idle" }
  | { phase: "running"; stage: "model" | "frames" | "analysis"; progress: number }
  | { phase: "done"; result: AnalysisResult; frames: PoseFrame[]; blob: Blob }
  | { phase: "error"; message: string; advice: string };

// Analysis is local: size only matters for memory. Duration (max 90 s) is checked on the video itself.
const MAX_BYTES = 2 * 1024 * 1024 * 1024;

export function useAnalysisJob() {
  const [state, setState] = useState<JobState>({ phase: "idle" });
  const abort = useRef<AbortController | null>(null);

  const run = useCallback(async (blob: Blob, exercise: ExerciseId) => {
    if (blob.size > MAX_BYTES) {
      setState({ phase: "error", message: "La vidéo est trop lourde (plus de 2 Go).", advice: "Filme une seule série de 3 à 10 répétitions, ou coupe la vidéo dans l'app Photos." });
      return;
    }
    // WhatsApp, Drive or file managers often give an empty or generic type (application/octet-stream):
    // only obvious non-videos are refused here; the browser's decoder decides for the rest.
    if (/^(image|audio|text)\//.test(blob.type) || blob.type === "application/pdf") {
      setState({ phase: "error", message: "Ce fichier n'est pas une vidéo.", advice: "Choisis un fichier MP4, MOV ou WebM." });
      return;
    }
    abort.current?.abort();
    track("video_import", { exercise, mb: Math.round(blob.size / 1e6), type: blob.type || "none" });
    const ac = new AbortController();
    abort.current = ac;
    const url = URL.createObjectURL(blob);
    setState({ phase: "running", stage: "model", progress: 0 });
    try {
      const { frames, meta, engine } = await extractPoses(url, (p) => setState({ phase: "running", stage: p.stage, progress: p.total ? p.done / p.total : 0 }), ac.signal);
      setState({ phase: "running", stage: "analysis", progress: 1 });
      await new Promise((r) => setTimeout(r, 50));
      const result = analyze({ frames, meta, requestedExercise: exercise });
      // opt-in diagnostics (localStorage "hf:debug" = "1"): keeps the numeric pose track in memory for support
      try { if (localStorage.getItem("hf:debug") === "1") (window as unknown as { __hf?: unknown }).__hf = { frames, meta, result, engine }; } catch { /* storage unavailable */ }
      setState({ phase: "done", result, frames, blob });
      track("analysis_done", { exercise, status: result.status, reps: result.reps?.length ?? 0, engine, seconds: Math.round(meta.duration) });
    } catch (e) {
      if ((e as Error).name === "AbortError") { setState({ phase: "idle" }); return; }
      console.error("[muscleglow] analysis failed", e);
      track("analysis_error", { exercise, code: e instanceof PoseError ? e.code : (e as Error)?.name || "unknown" });
      if (e instanceof PoseError) setState({ phase: "error", message: e.message, advice: e.advice });
      else setState({ phase: "error", message: REJECTION_TEXT.processing_error.message, advice: `${REJECTION_TEXT.processing_error.advice} (réf. : ${(e as Error)?.name || "inconnue"})` });
    } finally {
      URL.revokeObjectURL(url);
    }
  }, []);

  const cancel = useCallback(() => { abort.current?.abort(); setState({ phase: "idle" }); }, []);
  const reset = useCallback(() => setState({ phase: "idle" }), []);
  return { state, run, cancel, reset };
}
