"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

const NAV = [["/admin", "📊", "Statistiques"], ["/admin/contenus", "🏋️", "Exercices"], ["/admin/videos", "🎥", "Vidéos"], ["/admin/programmes", "🧩", "Programmes"], ["/admin/offres", "💳", "Offres"]] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Administration" className="no-scrollbar mt-4 flex gap-1 overflow-x-auto lg:mt-8 lg:flex-col">
      {NAV.map(([href, e, l]) => {
        const on = href === "/admin" ? path === href : path.startsWith(href);
        return <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("focus-ring flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm", on ? "bg-volt/10 text-bone" : "text-bone/60 hover:text-bone")}><span aria-hidden>{e}</span>{l}</Link>;
      })}
    </nav>
  );
}
