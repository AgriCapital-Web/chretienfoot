import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "./brand";
import { navigation } from "@/lib/content";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  const transparent = pathname === "/" && !scrolled && !open;
  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 border-b transition-all duration-500", transparent ? "border-transparent bg-transparent" : "border-border bg-background/95 backdrop-blur-xl")}>
      <div className="section-shell flex h-20 items-center justify-between gap-5">
        <Brand />
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          {navigation.map((item) => (
            <Link key={item.to} to={item.to} className="text-[0.68rem] font-bold uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-primary [&.active]:text-primary">{item.label}</Link>
          ))}
        </nav>
        <Link to="/contact" className="hidden items-center gap-2 bg-primary px-4 py-3 text-[0.65rem] font-extrabold uppercase tracking-widest text-primary-foreground transition-transform hover:-translate-y-0.5 sm:inline-flex">Nous contacter <ArrowUpRight className="size-3.5" /></Link>
        <button type="button" onClick={() => setOpen((value) => !value)} className="inline-flex size-11 items-center justify-center border border-input lg:hidden" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && (
        <div className="h-[calc(100vh-5rem)] border-t border-border bg-background lg:hidden">
          <nav className="section-shell flex h-full flex-col justify-center py-10" aria-label="Navigation mobile">
            {navigation.map((item, index) => (
              <Link key={item.to} to={item.to} className="border-b border-border py-4 font-display text-4xl font-bold uppercase transition-colors hover:text-primary"><span className="mr-4 text-xs text-primary">0{index + 1}</span>{item.label}</Link>
            ))}
            <Link to="/contact" className="mt-8 inline-flex items-center justify-between bg-primary px-6 py-4 font-display text-2xl font-bold uppercase text-primary-foreground">Contact <ArrowUpRight /></Link>
          </nav>
        </div>
      )}
    </header>
  );
}
