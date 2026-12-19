import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/** Supabase e-mail confirmation / magic-link landing. */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const nextParam = url.searchParams.get("next") ?? "/bienvenue";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/app";
  if (isSupabaseConfigured) {
    // the link works once, and only in the browser that asked for it
    const failed = code ? (await (await supabaseServer()).auth.exchangeCodeForSession(code)).error : url.searchParams.has("error");
    if (failed) return NextResponse.redirect(new URL(`/connexion?erreur=lien&next=${encodeURIComponent(next)}`, url.origin));
  }
  return NextResponse.redirect(new URL(next, url.origin));
}
