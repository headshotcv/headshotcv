import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("focus-ring inline-flex items-center gap-2", className)} aria-label="MuscleGlow — accueil">
      <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden>
        <path d="M5 23V6l9 10 9-10v17" stroke="currentColor" strokeWidth="3.4" strokeLinecap="square" />
        <circle cx="23" cy="5" r="2.6" fill="var(--color-volt)" />
      </svg>
      <span className="text-[17px] font-extrabold tracking-tight [font-stretch:75%]">
        Muscle<span className="text-volt">Glow</span>
      </span>
    </Link>
  );
}
