"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAccount } from "@/lib/store/AccountProvider";
import { hasAccess } from "@/lib/store/types";
import { computeXp } from "@/lib/gamification";
import { Logo } from "@/components/ui/Logo";
import { LocalModeBanner } from "./LocalModeBanner";
import { resetDemo } from "@/lib/demo/demoRepo";
import { VoiceToggle } from "@/components/coach/CoachVoice";
import { useClaimDraft } from "@/lib/store/useClaimDraft";
import { cn } from "@/lib/cn";

type Item = readonly [href: string, label: string, icon: string];
const I = {
  home: "M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z",
  play: "M7 4l13 8-13 8z",
  program: "M4 5h16M4 12h16M4 19h10",
  calendar: "M4 6h16v14H4zM4 10h16M9 3v4M15 3v4",
  library: "M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12",
  progress: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  coach: "M4 5h16v11H9l-5 4z",
  analyze: "M12 8a4 4 0 100 8 4 4 0 000-8zM3 7h3l2-3h8l2 3h3v13H3z",
  analyses: "M5 4h14v16H5zM9 9h6M9 13h6M9 17h3",
  bilan: "M9 4h6v3H9zM6 6h12v15H6zM9 12l2 2 4-4",
  profile: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4 4-6 8-6s7 2 8 6",
  card: "M3 6h18v12H3zM3 10h18M7 15h3",
  settings: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
};

const GROUPS: { title: string; items: Item[] }[] = [
  { title: "Entraînement", items: [["", "Vue d’ensemble", I.home], ["/entrainement", "Entraînement du jour", I.play], ["/programme", "Mon programme", I.program], ["/calendrier", "Calendrier", I.calendar], ["/exercices", "Bibliothèque", I.library], ["/progression", "Ma progression", I.progress]] },
  { title: "Coaching", items: [["/coach", "Coach personnel", I.coach], ["/analyser", "Analyser un mouvement", I.analyze], ["/analyses", "Mes analyses", I.analyses], ["/bilan", "Mon bilan", I.bilan]] },
  { title: "Compte", items: [["/compte", "Mon profil", I.profile], ["/abonnement", "Mon abonnement", I.card], ["/parametres", "Paramètres", I.settings]] },
];
const ALL = GROUPS.flatMap((g) => g.items);
const MOBILE: Item[] = [["", "Accueil", I.home], ["/programme", "Programme", I.program], ["/entrainement", "Séance", I.play], ["/progression", "Progrès", I.progress]];

function Icon({ d, className }: { d: string; className?: string }) {
  return <svg viewBox="0 0 24 24" className={cn("h-5 w-5 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" aria-hidden><path d={d} /></svg>;
}

function UserCard({ base }: { base: string }) {
  const { user, data } = useAccount();
  const x = computeXp(data);
  const name = user?.firstName || user?.email?.split("@")[0] || "";
  return (
    <Link href={`${base}/compte`} className="focus-ring group flex items-center gap-3 rounded-2xl border border-line bg-white/[0.02] p-3 transition-colors hover:border-bone/25">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-volt to-[#3affc8] font-bold uppercase text-ink" aria-hidden>{name.slice(0, 1) || "?"}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{name}</span>
        <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-line" role="img" aria-label={`Niveau ${x.level}, ${x.into} sur ${x.next} XP`}><span className="block h-full rounded-full bg-volt" style={{ width: `${(x.into / x.next) * 100}%` }} /></span>
        <span className="mt-1 block font-mono text-[10px] text-mute">Niveau {x.level} · {x.xp.toLocaleString("fr-FR")} XP</span>
      </span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { base, demo, refresh, data } = useAccount();
  useClaimDraft();
  const path = usePathname();
  const [more, setMore] = useState(false);
  useEffect(() => { setMore(false); }, [path]);
  const active = (href: string) => (href === "" ? path === base : path === base + href || path.startsWith(base + href + "/"));
  const current = ALL.find(([h]) => active(h));
  const access = hasAccess(data.subscription);
  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <div className="min-h-dvh">
      {demo ? (
        <div className="sticky top-0 z-50 flex items-center justify-center gap-4 bg-volt px-4 py-2 text-center text-xs font-semibold text-ink">
          <span>DÉMONSTRATION · données fictives, isolées des vrais comptes</span>
          <button onClick={() => { resetDemo(); refresh(); }} className="rounded-full bg-ink px-3 py-1 text-volt">Réinitialiser</button>
          <button onClick={() => { resetDemo(true); refresh(); }} className="hidden rounded-full border border-ink px-3 py-1 sm:inline">Vider</button>
        </div>
      ) : (
        <LocalModeBanner />
      )}
      <div className="lg:grid lg:grid-cols-[272px_1fr]">
        <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-gradient-to-b from-white/[0.02] to-transparent p-5 lg:flex">
          <Logo href={base} />
          <nav className="mt-8 flex flex-1 flex-col gap-6" aria-label="Espace personnel">
            {GROUPS.map((g) => (
              <div key={g.title}>
                <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">{g.title}</p>
                <ul className="space-y-0.5">
                  {g.items.map(([href, label, d]) => {
                    const on = active(href);
                    return (
                      <li key={href}>
                        <Link href={base + href} aria-current={on ? "page" : undefined} className={cn("focus-ring relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] transition-colors", on ? "text-bone" : "text-bone/60 hover:bg-white/[0.03] hover:text-bone")}>
                          {on && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-xl border border-volt/25 bg-volt/[0.08]" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                          <Icon d={d} className={cn("relative", on && "text-volt")} /><span className="relative">{label}</span>
                          {href === "/entrainement" && !on && <span className="relative ml-auto h-2 w-2 rounded-full bg-volt" aria-hidden />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
          {!access && !demo && <Link href="/abonnement" className="focus-ring mb-3 rounded-2xl border border-volt/40 bg-volt/[0.07] p-3 text-sm"><span aria-hidden>🔓 </span><strong>Débloquer l’accès complet</strong><span className="block text-xs text-bone/65">Séances guidées, suivi et coach</span></Link>}
          <UserCard base={base} />
        </aside>
        <div className="min-w-0 pb-28 lg:pb-0">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-line bg-ink/80 px-[var(--gutter)] backdrop-blur-xl lg:h-16 lg:px-12">
            <div className="lg:hidden"><Logo href={base} /></div>
            <p suppressHydrationWarning className="hidden font-mono text-[11px] uppercase tracking-[0.16em] text-mute lg:block">{current?.[1] ?? "Mon espace"} · {today}</p>
            <div className="flex items-center gap-2">
              <VoiceToggle compact />
              <Link href={`${base}/entrainement`} className="focus-ring hidden min-h-10 items-center gap-2 rounded-full bg-volt px-4 text-sm font-semibold text-ink transition-transform hover:scale-[1.03] sm:inline-flex"><Icon d={I.play} className="h-4 w-4" />S’entraîner</Link>
              <Link href={`${base}/compte`} aria-label="Mon profil" className="focus-ring flex h-10 w-10 items-center justify-center rounded-full border border-line lg:hidden"><Icon d={I.profile} className="h-4 w-4" /></Link>
            </div>
          </header>
          <main className="px-[var(--gutter)] py-8 lg:px-12 lg:py-10">{children}</main>
        </div>
      </div>
      {/* mobile tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden" aria-label="Navigation">
        <div className="grid grid-cols-5">
          {MOBILE.map(([href, label, d]) => (
            <Link key={href} href={base + href} aria-current={active(href) ? "page" : undefined} className={cn("flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-[10px]", active(href) ? "text-bone" : "text-bone/55")}>
              {href === "/entrainement" ? <span className="-mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-volt text-ink shadow-[0_8px_30px_-6px_rgba(212,255,58,0.6)]"><Icon d={d} /></span> : <Icon d={d} className={active(href) ? "text-volt" : ""} />}
              {label}
            </Link>
          ))}
          <button onClick={() => setMore(true)} className="flex min-h-14 flex-col items-center justify-center gap-1 py-2 text-[10px] text-bone/55" aria-haspopup="dialog">
            <Icon d="M5 12h.01M12 12h.01M19 12h.01" />Plus
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {more && (
          <div role="dialog" aria-modal="true" aria-label="Plus" className="fixed inset-0 z-50 lg:hidden" onClick={() => setMore(false)}>
            <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-[28px] border-t border-line bg-ink-2 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
              <span className="mx-auto mb-3 block h-1 w-10 rounded-full bg-line" aria-hidden />
              <div className="mb-3"><UserCard base={base} /></div>
              {GROUPS.map((g) => (
                <div key={g.title} className="mb-2">
                  <p className="px-4 pt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-mute">{g.title}</p>
                  {g.items.filter(([h]) => !MOBILE.some(([m]) => m === h)).map(([href, label, d]) => (
                    <Link key={href} href={base + href} onClick={() => setMore(false)} className={cn("flex min-h-12 items-center gap-4 rounded-2xl px-4 py-3 text-[17px]", active(href) && "bg-white/[0.05] text-volt")}><Icon d={d} />{label}</Link>
                  ))}
                </div>
              ))}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
