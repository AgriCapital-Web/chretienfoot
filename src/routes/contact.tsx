import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/reveal";
import { contact, images } from "@/lib/content";

export const Route = createFileRoute("/contact")({
  validateSearch: z.object({ sujet: z.string().optional() }),
  head: () => ({ meta: [{ title: "Contact — CHRÉTIEN FOOT à Yamoussoukro" }, { name: "description", content: "Contactez CHRÉTIEN FOOT pour rejoindre les activités, mobiliser une église ou proposer un partenariat." }, { property: "og:title", content: "Contactez CHRÉTIEN FOOT" }, { property: "og:description", content: "Parlons football, foi, jeunesse et engagement à Yamoussoukro." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ContactPage,
});

function ContactPage() {
  const { sujet } = Route.useSearch();
  return <main><PageHero eyebrow="Commençons la conversation" title="Parlons de" accent="la prochaine action." description="Une question, une équipe, une initiative ou un partenariat : écrivez-nous ou appelez directement l’équipe." image={images.youth} />
    <section className="section-shell py-24"><div className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr]"><Reveal><div><p className="eyebrow">Nous joindre</p><h2 className="display-title mt-5 text-5xl">À votre écoute.</h2><div className="mt-8 space-y-5"><div className="flex gap-4 border-b border-border pb-5"><MapPin className="mt-1 size-5 text-primary" /><div><h3 className="text-xs font-bold uppercase tracking-widest">Localisation</h3><p className="mt-2 text-sm text-muted-foreground">{contact.city}</p></div></div><a href={contact.phonePrimaryHref} className="flex gap-4 border-b border-border pb-5"><Phone className="mt-1 size-5 text-primary" /><div><h3 className="text-xs font-bold uppercase tracking-widest">Infoline principale</h3><p className="mt-2 text-sm text-muted-foreground">{contact.phonePrimary}</p></div></a><a href={contact.phoneSecondaryHref} className="flex gap-4 border-b border-border pb-5"><Phone className="mt-1 size-5 text-primary" /><div><h3 className="text-xs font-bold uppercase tracking-widest">Autre contact</h3><p className="mt-2 text-sm text-muted-foreground">{contact.phoneSecondary}</p></div></a><a href={contact.whatsapp} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary"><MessageCircle className="size-4" />Écrire sur WhatsApp</a></div></div></Reveal><Reveal delay={100}><ContactForm initialSubject={sujet} /></Reveal></div></section>
  </main>;
}
