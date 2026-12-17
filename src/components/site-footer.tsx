import { Link } from "@tanstack/react-router";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { Brand } from "./brand";
import { contact, navigation, partners } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="section-shell grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1fr]">
        <div>
          <Brand />
          <p className="mt-6 max-w-sm text-sm leading-7 text-muted-foreground">Une initiative chrétienne qui utilise le football pour rassembler la jeunesse, transmettre l’Évangile et construire une génération responsable.</p>
          <p className="mt-6 font-display text-xl font-semibold uppercase text-primary">Jésus, notre force.</p>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest">Explorer</h2>
          <div className="mt-5 flex flex-col items-start gap-3">
            {navigation.slice(0, 4).map((item) => <Link key={item.to} to={item.to} className="text-sm text-muted-foreground hover:text-primary">{item.label}</Link>)}
            <Link to="/partenaires" className="text-sm text-muted-foreground hover:text-primary">Partenaires</Link>
          </div>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest">Nous joindre</h2>
          <p className="mt-5 flex gap-3 text-sm leading-6 text-muted-foreground"><MapPin className="mt-1 size-4 shrink-0 text-primary" />{contact.city}</p>
          <a href={contact.phonePrimaryHref} className="mt-4 flex gap-3 text-sm text-muted-foreground hover:text-primary"><Phone className="size-4 text-primary" />{contact.phonePrimary}</a>
          <a href={contact.phoneSecondaryHref} className="mt-3 flex gap-3 text-sm text-muted-foreground hover:text-primary"><Phone className="size-4 text-primary" />{contact.phoneSecondary}</a>
        </div>
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest">Avec nous</h2>
          <p className="mt-5 text-sm leading-7 text-muted-foreground">{partners.join(" • ")}</p>
          <Link to="/sengager" className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">Devenir acteur <ArrowUpRight className="size-4" /></Link>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="section-shell flex flex-col gap-3 py-5 text-[0.65rem] uppercase tracking-wider text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© CHRÉTIEN FOOT — Ensemble, les âmes reviendront à Jésus-Christ.</p>
          <div className="flex gap-5"><Link to="/confidentialite" className="hover:text-primary">Confidentialité</Link><Link to="/admin/connexion" className="hover:text-primary">Administration</Link></div>
        </div>
      </div>
    </footer>
  );
}
