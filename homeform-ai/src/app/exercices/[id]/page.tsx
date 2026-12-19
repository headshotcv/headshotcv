import { notFound } from "next/navigation";
import { MarketingShell } from "@/components/marketing/MarketingShell";
import { ExerciseSheet } from "@/components/library/ExerciseSheet";
import { CATALOG, getExercise, MUSCLES } from "@/lib/catalog";

export function generateStaticParams() { return CATALOG.map((e) => ({ id: e.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = getExercise(id);
  return e ? { title: e.name, description: `${e.name} (${e.nameEn}) : ${MUSCLES[e.primary].toLowerCase()}. ${e.cue}` } : { title: "Exercice" };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const e = getExercise(id);
  if (!e || e.retired) notFound();
  return <MarketingShell><div className="wrap pt-10"><ExerciseSheet exercise={e} hrefBase="/exercices" analyseHref="/analyser" /></div></MarketingShell>;
}
