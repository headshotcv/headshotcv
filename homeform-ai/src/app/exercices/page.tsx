import { MarketingShell } from "@/components/marketing/MarketingShell";
import { PublicLibrary } from "@/components/library/PublicLibrary";
import { CATALOG } from "@/lib/catalog";

export const metadata = { title: "Bibliothèque d’exercices", description: `${CATALOG.length} exercices à faire chez soi, avec ou sans matériel : démonstration, consignes, erreurs fréquentes, sécurité et variantes.` };

export default function Page() {
  return (
    <MarketingShell>
      <section className="wrap pt-14 sm:pt-20">
        <p className="eyebrow mb-4 flex items-center gap-3 !text-bone/70"><span className="h-px w-8 bg-volt" />Bibliothèque</p>
        <h1 className="display max-w-4xl text-[13vw] sm:text-7xl lg:text-8xl">{CATALOG.length} exercices.<br /><span className="text-volt">Ton matériel, ton niveau.</span></h1>
        <p className="mt-6 max-w-2xl text-lg text-bone/75">Chaque fiche détaille la position, l’exécution, la respiration, les erreurs fréquentes, la sécurité et les variantes. Le statut d’analyse vidéo est indiqué honnêtement pour chaque exercice.</p>
      </section>
      <section className="wrap pb-24 pt-8"><PublicLibrary /></section>
    </MarketingShell>
  );
}
