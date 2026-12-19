import { CLIPS, clipPoster } from "@/components/media/clips";
import { listContent } from "@/lib/admin/store";
export const dynamic = "force-dynamic";
export default async function Page() {
  const ov = await listContent("exercise").catch(() => []);
  const withVideo = ov.filter((r) => typeof r.value.video === "string" && r.value.video);
  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Médias</p><h1 className="display mt-2 text-5xl sm:text-6xl">Vidéos</h1></div>
      <p className="text-sm text-bone/70">Vidéos de démonstration intégrées au site (licence Mixkit, usage commercial autorisé, pas de redistribution des fichiers seuls). Les pistes de squelette ont été calculées avec le moteur d’analyse du site.</p>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Object.entries(CLIPS).map(([k, c]) => (
          <li key={k} className="fx-card overflow-hidden rounded-[24px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={clipPoster(k as keyof typeof CLIPS)} alt={c.alt} className="aspect-video w-full object-cover" loading="lazy" />
            <div className="p-4"><p className="text-sm font-semibold">{c.alt}</p><p className="mt-1 font-mono text-xs text-mute">{k} · Mixkit #{c.id} · {c.pose ? "squelette disponible" : "sans squelette"}</p></div>
          </li>
        ))}
      </ul>
      <section className="fx-card rounded-[24px] p-6">
        <p className="eyebrow">Vidéos ajoutées aux fiches d’exercices ({withVideo.length})</p>
        {withVideo.length ? <ul className="mt-3 space-y-1 text-sm">{withVideo.map((r) => <li key={r.key} className="flex justify-between gap-3"><span className="font-mono">{r.key}</span><a href={String(r.value.video)} className="truncate underline" target="_blank" rel="noreferrer">{String(r.value.video)}</a></li>)}</ul> : <p className="mt-3 text-sm text-mute">Aucune. Ajoute une URL depuis l’onglet Exercices.</p>}
      </section>
    </div>
  );
}
