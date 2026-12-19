"use client";
import { useEffect, useState } from "react";
import { getDraftProfile } from "@/lib/store/draft";
import { normalizeEquipment, type EquipmentId } from "@/lib/catalog";
import { ExerciseLibrary } from "./ExerciseLibrary";

/** Public library: uses the equipment from the questionnaire when the visitor filled it on this device. */
export function PublicLibrary() {
  const [owned, setOwned] = useState<EquipmentId[] | null | undefined>(undefined);
  useEffect(() => { const p = getDraftProfile(); setOwned(p?.equipment?.length ? normalizeEquipment(p.equipment) : null); }, []);
  if (owned === undefined) return <div className="h-96" aria-busy="true" />;
  return <ExerciseLibrary hrefBase="/exercices" owned={owned} />;
}
