import { Link } from "@tanstack/react-router";
import officialLogo from "@/assets/Logo Chrétien Foot.png";
import { cn } from "@/lib/utils";

export function BrandSymbol({ className }: { className?: string }) {
  return (
    <img
      src={officialLogo}
      alt=""
      width={72}
      height={72}
      decoding="async"
      className={cn("size-12 shrink-0 object-contain transition-transform duration-500 group-hover:scale-105", className)}
      aria-hidden="true"
    />
  );
}

export function Brand({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link to="/" className={cn("group inline-flex min-w-0 items-center gap-3", className)} aria-label="CHRÉTIEN FOOT — Accueil">
      <BrandSymbol />
      {!compact && (
        <span className="min-w-0 leading-none">
          <span className="block font-display text-[1.45rem] font-extrabold uppercase tracking-tight">Chrétien Foot</span>
          <span className="mt-1 block text-[0.52rem] font-bold uppercase tracking-[0.2em] text-primary">Le terrain de la destinée</span>
        </span>
      )}
    </Link>
  );
}
