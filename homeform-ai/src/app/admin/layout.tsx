import { redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { adminAccess } from "@/lib/admin/auth";
import { Logo } from "@/components/ui/Logo";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };

/** Every /admin page is gated here, on the server, before anything is rendered. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const a = await adminAccess();
  if (!a.ok && a.reason === "not_signed_in") redirect("/connexion?next=/admin");
  if (!a.ok) {
    return (
      <main className="wrap flex min-h-dvh flex-col items-center justify-center py-20 text-center">
        <Logo />
        <h1 className="display mt-8 text-5xl">Accès réservé</h1>
        <p className="mt-4 max-w-md text-bone/70">{a.reason === "forbidden" ? "Ce compte n’a pas les droits d’administration." : "L’espace administrateur s’active dès que Supabase est configuré et que ton e-mail figure dans la variable ADMIN_EMAILS."}</p>
        <Link href="/" className="mt-8 underline">Retour au site</Link>
      </main>
    );
  }
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-line p-5 lg:sticky lg:top-0 lg:h-dvh lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between lg:block"><Logo href="/admin" /><p className="font-mono text-[10px] uppercase tracking-[0.16em] text-flare lg:mt-2">Administration</p></div>
        <AdminNav />
        <p className="mt-6 hidden truncate text-xs text-mute lg:block">{a.email}{a.mode === "local-dev" ? " · données en mémoire" : ""}</p>
      </aside>
      <main className="min-w-0 px-[var(--gutter)] py-8 lg:px-10">{children}</main>
    </div>
  );
}
