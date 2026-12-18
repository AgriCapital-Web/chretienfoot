import { Link } from "@tanstack/react-router";
import { MapPin, Phone } from "lucide-react";
import { Brand } from "./brand";
import { contact, navigation } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="section-shell grid grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-2 md:gap-12 md:py-16 lg:grid-cols-[1.4fr_0.8fr_1fr]">
        <div className="col-span-2 md:col-span-1">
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
        <div className="min-w-0">
          <h2 className="text-xs font-bold uppercase tracking-widest">Nous joindre</h2>
          <p className="mt-5 flex gap-3 text-sm leading-6 text-muted-foreground"><MapPin className="mt-1 size-4 shrink-0 text-primary" />{contact.city}</p>
          <a href={contact.phonePrimaryHref} className="mt-4 flex gap-3 text-sm text-muted-foreground hover:text-primary"><Phone className="size-4 text-primary" />{contact.phonePrimary}</a>
          <a href={contact.phoneSecondaryHref} className="mt-3 flex gap-3 text-sm text-muted-foreground hover:text-primary"><Phone className="size-4 text-primary" />{contact.phoneSecondary}</a>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="section-shell flex w-full flex-col items-center gap-3 py-5 text-center text-xs text-muted-foreground">
          <p className="w-full text-center">© CHRÉTIEN FOOT — Ensemble, les âmes reviendront à Jésus-Christ.</p>
          <div className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center">
            <Link to="/confidentialite" className="hover:text-primary">Confidentialité</Link>
            <Link to="/admin/connexion" className="hover:text-primary">Administration</Link>
          </div>
          <div className="flex w-full justify-center text-center">
            <p className="m-0 block w-full text-center" style={{ textAlign: "center" }}>
              <span className="inline-flex items-center justify-center gap-1.5 normal-case tracking-normal">
                Développé par
                <span className="font-extrabold tracking-tight"><span className="text-[#142b4a]">InovDigit</span><span className="text-[#e6a52d]">_Studio</span></span>
              </span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
