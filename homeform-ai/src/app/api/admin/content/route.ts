import { NextResponse } from "next/server";
import { z } from "zod";
import { adminAccess } from "@/lib/admin/auth";
import { deleteContent, listContent, putContent } from "@/lib/admin/store";

export const dynamic = "force-dynamic";

const Kind = z.enum(["exercise", "offer", "program"]);
const Row = z.object({
  kind: Kind,
  key: z.string().regex(/^[a-z0-9-]{1,64}$/),
  value: z.record(z.string(), z.union([z.string().max(2000), z.number(), z.boolean(), z.null()])).refine((o) => Object.keys(o).length <= 20),
});

async function guard() {
  const a = await adminAccess();
  return a.ok ? a : null;
}

export async function GET(req: Request) {
  const a = await guard();
  if (!a) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  const kind = Kind.safeParse(new URL(req.url).searchParams.get("kind"));
  return NextResponse.json({ rows: await listContent(kind.success ? kind.data : undefined) });
}

export async function PUT(req: Request) {
  const a = await guard();
  if (!a) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  const p = Row.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  if (p.data.kind === "exercise" && typeof p.data.value.video === "string" && p.data.value.video && !/^https:\/\//.test(p.data.value.video)) return NextResponse.json({ error: "L’URL de la vidéo doit commencer par https://" }, { status: 400 });
  try { await putContent(p.data, a.email); } catch (e) { return NextResponse.json({ error: (e as Error).message }, { status: 503 }); }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const a = await guard();
  if (!a) return NextResponse.json({ error: "Accès refusé." }, { status: 403 });
  const u = new URL(req.url);
  const kind = Kind.safeParse(u.searchParams.get("kind"));
  const key = u.searchParams.get("key") ?? "";
  if (!kind.success || !/^[a-z0-9-]{1,64}$/.test(key)) return NextResponse.json({ error: "Données invalides." }, { status: 400 });
  await deleteContent(kind.data, key);
  return NextResponse.json({ ok: true });
}
