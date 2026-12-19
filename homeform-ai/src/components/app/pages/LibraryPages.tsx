"use client";
import { notFound } from "next/navigation";
import { useMemo } from "react";
import { useAccount } from "@/lib/store/AccountProvider";
import { getExercise, normalizeEquipment } from "@/lib/catalog";
import { ExerciseLibrary } from "@/components/library/ExerciseLibrary";
import { ExerciseSheet } from "@/components/library/ExerciseSheet";
import { PageSkeleton, PageTitle } from "../Paywall";

export function AppLibraryPage() {
  const { data, loading, base } = useAccount();
  if (loading) return <PageSkeleton />;
  const owned = data.profile?.equipment?.length ? normalizeEquipment(data.profile.equipment) : null;
  return (
    <div>
      <PageTitle eyebrow="Bibliothèque" title="Exercices" />
      <ExerciseLibrary hrefBase={`${base}/exercices`} owned={owned} inApp />
    </div>
  );
}

export function AppExercisePage({ id }: { id: string }) {
  const { data, loading, base } = useAccount();
  const ex = getExercise(id);
  const history = useMemo(() => {
    if (!ex) return null;
    return [...data.logs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).flatMap((l) => {
      const it = l.items.find((i) => i.exerciseId === ex.id && i.sets.length);
      return it ? [{ date: l.createdAt, unit: it.unit, sets: it.sets }] : [];
    });
  }, [data.logs, ex]);
  if (!ex || ex.retired) notFound();
  if (loading) return <PageSkeleton />;
  return <ExerciseSheet exercise={ex} hrefBase={`${base}/exercices`} history={history} analyseHref={`${base}/analyser`} />;
}
