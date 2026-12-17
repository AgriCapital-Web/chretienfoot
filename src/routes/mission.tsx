import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { images, values } from "@/lib/content";
import { SiteImage } from "@/components/site-image";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/mission")({
  head: () => seoHead({ title: "Notre mission | CHRÉTIEN FOOT", description: "Découvrez la mission de CHRÉTIEN FOOT : évangélisation par le football, fraternité entre les églises, formation et accompagnement de la jeunesse.", path: "/mission", image: "/images/yakro-tour-launch.svg" }),
  component: MissionPage,
});

function MissionPage() {
  return <main><PageHero eyebrow="Qui sommes-nous ?" title="Une foi qui" accent="prend le terrain." description="CHRÉTIEN FOOT associe le football à l’évangélisation pour toucher, rassembler et accompagner la jeunesse autour de Jésus-Christ." image={images.fraternity} />
    <section className="section-shell py-24"><Reveal><div className="grid gap-12 md:grid-cols-2"><div><p className="eyebrow">Notre mission</p><h2 className="display-title mt-5 text-5xl md:text-7xl">Former une jeunesse de foi.</h2></div><div className="space-y-5 text-sm leading-8 text-muted-foreground"><p>Faire du football un instrument d’évangélisation, d’unité et de transformation sociale. Amener les jeunes à découvrir Jésus-Christ et encourager une relation personnelle avec Dieu.</p><p>Rassembler les jeunes chrétiens, promouvoir la fraternité entre les églises, encourager les talents et former une génération responsable, disciplinée et solidaire.</p><blockquote className="border-l-2 border-primary pl-6 font-display text-3xl font-semibold uppercase leading-tight text-foreground">« Le football rassemble, Jésus transforme les vies. »</blockquote></div></div></Reveal></section>
    <section className="bg-card py-24"><div className="section-shell"><Reveal><p className="eyebrow">Notre vision</p><h2 className="display-title mt-5 max-w-5xl text-5xl md:text-7xl">Un mouvement chrétien sportif, d’ici à <span className="text-primary">l’international.</span></h2><p className="mt-6 max-w-2xl text-sm leading-8 text-muted-foreground">Porter cette vision dans les villes, les communes, les quartiers et les communautés chrétiennes, en Côte d’Ivoire et au-delà.</p></Reveal><div className="mt-14 grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">{values.map((value, index) => <Reveal key={value.name} delay={index * 60}><div className="h-full bg-card p-7"><span className="text-xs font-bold text-primary">0{index + 1}</span><h3 className="mt-5 font-display text-4xl font-bold uppercase">{value.name}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{value.text}</p></div></Reveal>)}</div></div></section>
    <section className="section-shell py-24"><Reveal><div className="grid items-center gap-12 md:grid-cols-[0.8fr_1.2fr]"><SiteImage src={images.officialLogo} alt="Logo officiel CHRÉTIEN FOOT" width={255} height={280} className="mx-auto w-full max-w-xs object-contain" /><div><p className="eyebrow">Le message du fondateur</p><h2 className="mt-6 font-display text-4xl font-bold uppercase">Kouassi Jean Jacques</h2><p className="mt-2 text-xs uppercase tracking-widest text-primary">Initiateur de CHRÉTIEN FOOT</p><p className="mt-6 text-lg leading-9">« Ensemble, les âmes reviendront à Jésus-Christ ! »</p><p className="mt-5 text-sm leading-8 text-muted-foreground">Une jeunesse de foi engagée pour Christ, dans le sport et dans la vie. CHRÉTIEN FOOT — Le terrain de la destinée.</p></div></div></Reveal></section>
  </main>;
}
