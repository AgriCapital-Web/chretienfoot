import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function BrandSymbol({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-10", className)} aria-hidden="true">
      <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M13 31c8-1 16-8 20-20M14 15c8 2 15 8 20 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 10v18M18 16h12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="33" cy="33" r="7" fill="currentColor" />
      <path d="m33 29 2 3 4 .5-2 3-4-.5-2-3 2-3Z" fill="var(--background)" />
    </svg>
  );
}

export function Brand({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex items-center gap-3", className)} aria-label="CHRÉTIEN FOOT — Accueil">
      <BrandSymbol className="shrink-0 text-primary transition-transform duration-500 group-hover:rotate-6" />
      {!compact && (
        <span className="min-w-0 leading-none">
          <span className="block font-display text-[1.55rem] font-extrabold uppercase tracking-tight">Chrétien Foot</span>
          <span className="mt-1 block text-[0.52rem] font-bold uppercase tracking-[0.24em] text-primary">Le terrain de la destinée</span>
        </span>
      )}
    </Link>
  );
}
