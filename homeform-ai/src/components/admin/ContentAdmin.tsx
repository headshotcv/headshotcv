"use client";
import { useEffect, useMemo, useState } from "react";
import { CATALOG, CATEGORIES, type Category } from "@/lib/catalog";
import { AiBadge } from "@/components/library/bits";
import { ExerciseDemo } from "@/components/figure/ExerciseDemo";
import { Button } from "@/components/ui/Button";
import { GlowCard } from "@/components/ui/fx";
import { cn } from "@/lib/cn";

type Row = { kind: string; key: string; value: Record<string, unknown> };
async function api(method: "PUT" | "DELETE", body?: Row, q?: string) {
  const r = await fetch(`/api/admin/content${q ?? ""}`, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? "Erreur");
}

/* ------------------------------------------------------------------ exercises */

export function ExercisesAdmin({ initial }: { initial: Row[] }) {
  const [ov, setOv] = useState<Record<string, Record<string, unknown>>>(() => Object.fromEntries(initial.map((r) => [r.key, r.value])));
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Category | "">("");
  const [ai, setAi] = useState("");
  const [only, setOnly] = useState<"" | "hidden" | "featured" | "nodemo">("");
  const [page, setPage] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [edit, setEdit] = useState<string | null>(null);
  const [video, setVideo] = useState("");
  const list = useMemo(() => CATALOG.filter((e) => {
    if (q && !`${e.name} ${e.nameEn} ${e.id}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (cat && !e.categories.includes(cat)) return false;
    if (ai && e.ai !== ai) return false;
    if (only === "hidden" && !ov[e.id]?.hidden) return false;
    if (only === "featured" && !ov[e.id]?.featured) return false;
    if (only === "nodemo" && e.demo) return false;
    return true;
  }), [q, cat, ai, only, ov]);
  useEffect(() => setPage(0), [q, cat, ai, only]);
  const PER = 25;
  const shown = list.slice(page * PER, page * PER + PER);

  async function save(id: string, patch: Record<string, unknown>) {
    const value = { ...(ov[id] ?? {}), ...patch };
    try {
      if (!value.hidden && !value.featured && !value.video) await api("DELETE", undefined, `?kind=exercise&key=${id}`);
      else await api("PUT", { kind: "exercise", key: id, value });
      setOv((o) => ({ ...o, [id]: value }));
      setMsg("Enregistré.");
    } catch (e) { setMsg((e as Error).message); }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher…" aria-label="Rechercher un exercice" className="min-h-11 flex-1 rounded-full border border-line bg-ink-2 px-4 outline-none focus:border-volt" />
        <select value={cat} onChange={(e) => setCat(e.target.value as Category | "")} aria-label="Catégorie" className="min-h-11 rounded-full border border-line bg-ink-2 px-3"><option value="">Toutes catégories</option>{Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select value={ai} onChange={(e) => setAi(e.target.value)} aria-label="Statut IA" className="min-h-11 rounded-full border border-line bg-ink-2 px-3"><option value="">Tous statuts IA</option><option value="available">Analyse disponible</option><option value="experimental">Expérimentale</option><option value="guided">Guidé</option></select>
        <select value={only} onChange={(e) => setOnly(e.target.value as typeof only)} aria-label="Filtre" className="min-h-11 rounded-full border border-line bg-ink-2 px-3"><option value="">Tous</option><option value="hidden">Masqués</option><option value="featured">Mis en avant</option><option value="nodemo">Sans démonstration</option></select>
      </div>
      <p className="text-sm text-mute" aria-live="polite">{list.length} exercice(s) · {Object.values(ov).filter((v) => v.hidden).length} masqué(s) · {Object.values(ov).filter((v) => v.featured).length} mis en avant{msg ? ` · ${msg}` : ""}</p>
      <GlowCard className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line font-mono text-[10px] uppercase tracking-[0.12em] text-mute"><tr><th className="p-3">Exercice</th><th>Catégorie</th><th>Niveau</th><th>IA</th><th>Visible</th><th>En avant</th><th>Vidéo</th></tr></thead>
          <tbody className="divide-y divide-line">
            {shown.map((e) => {
              const o = ov[e.id] ?? {};
              return (
                <tr key={e.id} className={cn(o.hidden ? "opacity-50" : "")}>
                  <td className="p-3"><div className="flex items-center gap-3"><ExerciseDemo demo={e.demo} skeleton={false} className="h-10 w-14 shrink-0 rounded-lg" label={e.name} /><span><span className="block font-semibold">{e.name}</span><span className="font-mono text-[11px] text-mute">{e.id}</span></span></div></td>
                  <td className="text-bone/75">{CATEGORIES[e.categories[0]]}</td>
                  <td className="tabular">{e.level}</td>
                  <td><AiBadge status={e.ai} short /></td>
                  <td><button type="button" role="switch" aria-checked={!o.hidden} aria-label={`Visibilité de ${e.name}`} onClick={() => save(e.id, { hidden: !o.hidden })} className={cn("focus-ring relative h-6 w-11 rounded-full transition-colors", o.hidden ? "bg-line" : "bg-volt")}><span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-ink transition-[left]", o.hidden ? "left-0.5" : "left-[22px]")} /></button></td>
                  <td><button type="button" aria-pressed={!!o.featured} aria-label={`Mettre en avant ${e.name}`} onClick={() => save(e.id, { featured: !o.featured })} className={cn("focus-ring rounded-full px-2 py-1 text-lg", o.featured ? "" : "opacity-30 grayscale")}>⭐</button></td>
                  <td>
                    {edit === e.id ? (
                      <form className="flex gap-1" onSubmit={(ev) => { ev.preventDefault(); save(e.id, { video: video.trim() || null }); setEdit(null); }}>
                        <input autoFocus value={video} onChange={(ev) => setVideo(ev.target.value)} placeholder="https://…" aria-label="URL de la vidéo" className="w-40 rounded-lg border border-line bg-ink px-2 py-1" />
                        <button className="rounded-lg bg-volt px-2 text-ink">OK</button>
                      </form>
                    ) : <button type="button" onClick={() => { setEdit(e.id); setVideo(String(o.video ?? "")); }} className="focus-ring text-xs underline text-bone/70 hover:text-volt">{o.video ? "Modifier" : "Ajouter"}</button>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </GlowCard>
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>← Précédent</Button>
        <span className="font-mono text-xs text-mute">Page {page + 1}/{Math.max(1, Math.ceil(list.length / PER))}</span>
        <Button variant="outline" size="sm" disabled={(page + 1) * PER >= list.length} onClick={() => setPage(page + 1)}>Suivant →</Button>
      </div>
      <p className="text-xs text-mute">Effet : un exercice masqué disparaît de la bibliothèque (publique et membres) ; « en avant » l’affiche en tête de la bibliothèque. Les programmes déjà générés ne sont pas modifiés. Vidéo : URL https d’une vidéo dont tu détiens les droits, affichée sur la fiche de l’exercice.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ offers (drafts) */

export function OffersAdmin({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [f, setF] = useState({ key: "", name: "", description: "", price: "", interval: "month", stripePriceId: "", active: false });
  const [msg, setMsg] = useState<string | null>(null);
  async function add(e: React.FormEvent) {
    e.preventDefault();
    const key = f.key.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 64);
    if (!key || !f.name.trim()) return setMsg("Identifiant et nom obligatoires.");
    const value = { name: f.name.trim(), description: f.description.trim(), price: f.price ? Number(f.price.replace(",", ".")) : null, interval: f.interval, stripePriceId: f.stripePriceId.trim() || null, active: f.active };
    try { await api("PUT", { kind: "offer", key, value }); setRows((r) => [...r.filter((x) => x.key !== key), { kind: "offer", key, value }]); setMsg("Offre enregistrée."); setF({ key: "", name: "", description: "", price: "", interval: "month", stripePriceId: "", active: false }); } catch (err) { setMsg((err as Error).message); }
  }
  async function remove(key: string) { try { await api("DELETE", undefined, `?kind=offer&key=${key}`); setRows((r) => r.filter((x) => x.key !== key)); } catch (err) { setMsg((err as Error).message); } }
  const inp = "min-h-11 w-full rounded-xl border border-line bg-ink-2 px-3 outline-none focus:border-volt";
  return (
    <div className="space-y-6">
      <GlowCard className="p-6">
        <p className="eyebrow">Offres préparées ({rows.length})</p>
        {rows.length === 0 ? <p className="mt-3 text-sm text-mute">Aucune offre préparée.</p> : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {rows.map((r) => (
              <li key={r.key} className="rounded-2xl border border-line p-4">
                <div className="flex items-start justify-between gap-2"><p className="font-semibold">{String(r.value.name)}</p><span className={cn("rounded-full px-2 py-0.5 text-xs", r.value.active ? "bg-volt text-ink" : "bg-line text-bone/70")}>{r.value.active ? "prête" : "brouillon"}</span></div>
                <p className="mt-1 text-sm text-bone/70">{String(r.value.description ?? "")}</p>
                <p className="mt-2 font-mono text-xs text-mute">{r.value.price !== null && r.value.price !== undefined ? `${String(r.value.price).replace(".", ",")} € / ${r.value.interval === "year" ? "an" : "mois"}` : "prix non défini"} · {r.value.stripePriceId ? String(r.value.stripePriceId) : "Price ID Stripe à créer"}</p>
                <button type="button" onClick={() => remove(r.key)} className="mt-3 text-xs text-flare underline">Supprimer</button>
              </li>
            ))}
          </ul>
        )}
      </GlowCard>
      <GlowCard className="p-6">
        <p className="eyebrow">Préparer une offre</p>
        <form onSubmit={add} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">Identifiant<input className={inp} value={f.key} onChange={(e) => setF({ ...f, key: e.target.value })} placeholder="premium-annuel" /></label>
          <label className="text-sm">Nom affiché<input className={inp} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Premium annuel" /></label>
          <label className="text-sm sm:col-span-2">Description<input className={inp} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></label>
          <label className="text-sm">Prix TTC (€)<input className={inp} inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} placeholder="à définir" /></label>
          <label className="text-sm">Période<select className={inp} value={f.interval} onChange={(e) => setF({ ...f, interval: e.target.value })}><option value="month">Mensuelle</option><option value="year">Annuelle</option></select></label>
          <label className="text-sm sm:col-span-2">Price ID Stripe (facultatif)<input className={inp} value={f.stripePriceId} onChange={(e) => setF({ ...f, stripePriceId: e.target.value })} placeholder="price_…" /></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} className="accent-[var(--color-volt)]" />Marquer comme prête</label>
          <div className="sm:col-span-2"><Button type="submit">Enregistrer l’offre</Button>{msg && <span role="status" className="ml-3 text-sm text-volt">{msg}</span>}</div>
        </form>
      </GlowCard>
    </div>
  );
}
