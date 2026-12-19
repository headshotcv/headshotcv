import { listContent } from "@/lib/admin/store";
import { ExercisesAdmin } from "@/components/admin/ContentAdmin";
export const dynamic = "force-dynamic";
export default async function Page() {
  const rows = await listContent("exercise").catch(() => []);
  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Contenus</p><h1 className="display mt-2 text-5xl sm:text-6xl">Exercices</h1></div>
      <ExercisesAdmin initial={rows} />
    </div>
  );
}
