import { NextResponse } from "next/server";
import { listContent } from "@/lib/admin/store";

export const dynamic = "force-dynamic";

/** Public, non-sensitive exercise overrides set in /admin (hidden / featured / demo video URL). */
export async function GET() {
  try {
    const rows = await listContent("exercise");
    const out: Record<string, { hidden?: boolean; featured?: boolean; video?: string }> = {};
    for (const r of rows) out[r.key] = { hidden: r.value.hidden === true, featured: r.value.featured === true, video: typeof r.value.video === "string" && r.value.video ? r.value.video : undefined };
    return NextResponse.json({ exercises: out }, { headers: { "cache-control": "public, max-age=0, s-maxage=20, stale-while-revalidate=60" } });
  } catch {
    return NextResponse.json({ exercises: {} });
  }
}
