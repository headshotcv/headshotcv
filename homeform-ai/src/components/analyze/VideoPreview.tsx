"use client";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { THRESHOLDS } from "@/lib/analysis/thresholds";

const fmtSize = (b: number) => (b > 1e9 ? `${(b / 1e9).toFixed(1)} Go` : `${Math.max(0.1, b / 1e6).toFixed(1)} Mo`);

/** Real preview of the imported video before any analysis (decoded by the browser, never uploaded). */
export function VideoPreview({ blob, onAnalyse, onBack }: { blob: Blob; onAnalyse: () => void; onBack: () => void }) {
  const url = useMemo(() => URL.createObjectURL(blob), [blob]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  const [meta, setMeta] = useState<{ d: number; w: number; h: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const name = (blob as File).name;
  const tooLong = meta && Number.isFinite(meta.d) && meta.d > THRESHOLDS.video.maxDuration + 0.5;
  const tooShort = meta && Number.isFinite(meta.d) && meta.d < THRESHOLDS.video.minDuration - 0.2;

  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow !text-volt">Aperçu</p>
      <h2 className="display mt-2 text-5xl sm:text-6xl">Ta vidéo</h2>
      <div className="mt-6 overflow-hidden rounded-[24px] border border-line bg-black">
        {!error ? (
          <video src={url} controls playsInline muted preload="metadata" className="max-h-[60dvh] w-full bg-black object-contain"
            onLoadedMetadata={(e) => { const v = e.currentTarget; setMeta({ d: v.duration, w: v.videoWidth, h: v.videoHeight }); }}
            onError={(e) => { const c = e.currentTarget.error?.code; setError(c === 4 ? "Ce navigateur ne sait pas lire ce format vidéo." : "La vidéo n’a pas pu être lue (fichier incomplet ou endommagé ?)."); }} />
        ) : (
          <div role="alert" className="p-8 text-center">
            <p className="text-lg font-semibold text-flare">{error}</p>
            <p className="mt-2 text-sm text-bone/75">Les vidéos d’iPhone récentes sont en HEVC (H.265) : Safari et Chrome à jour les lisent, Firefox non. Sinon, exporte la vidéo en MP4 (H.264) ou, sur iPhone : Réglages › Appareil photo › Formats › « Le plus compatible ».</p>
          </div>
        )}
      </div>
      <p className="mt-3 font-mono text-xs text-mute">
        {name ? `${name} · ` : ""}{fmtSize(blob.size)}{meta && Number.isFinite(meta.d) ? ` · ${meta.d.toFixed(1)} s` : ""}{meta?.w ? ` · ${meta.w}×${meta.h}` : ""}
      </p>
      {tooLong && <p role="alert" className="mt-3 text-sm text-flare">Cette vidéo dure plus de {THRESHOLDS.video.maxDuration} s : coupe-la pour ne garder qu’une série de 3 à 10 répétitions.</p>}
      {tooShort && <p role="alert" className="mt-3 text-sm text-flare">Cette vidéo dure moins de {THRESHOLDS.video.minDuration} s : filme une série complète.</p>}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button size="lg" arrow onClick={onAnalyse} disabled={!!error || !!tooLong || !!tooShort}>Analyser cette vidéo</Button>
        <Button size="lg" variant="outline" onClick={onBack}>Choisir une autre vidéo</Button>
      </div>
      <p className="mt-4 text-xs text-mute">L’analyse se fait sur ton appareil. La vidéo n’est envoyée sur aucun serveur.</p>
    </div>
  );
}
