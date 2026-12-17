import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { activities, images } from "@/lib/content";
import { SiteImage } from "@/components/site-image";

export const Route = createFileRoute("/activites")({
  head: () => ({ meta: [{ title: "Nos activités — CHRÉTIEN FOOT" }, { name: "description", content: "Tournois inter-églises, évangélisation, détection de talents, formation et actions sociales à Yamoussoukro." }, { property: "og:title", content: "Les activités de CHRÉTIEN FOOT" }, { property: "og:description", content: "Sur le terrain et au-delà : sport, foi, formation et solidarité." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: ActivitiesPage,
});

function ActivitiesPage() {
  return <main><PageHero eyebrow="Agir ensemble" title="Le sport comme" accent="point de départ." description="Chaque activité est une occasion de transmettre la foi, de révéler les talents et de construire des liens durables." image={images.talents} />
    <section className="section-shell py-24"><div className="space-y-24">{activities.map((activity, index) => <Reveal key={activity.number}><article className="grid items-center gap-8 md:grid-cols-2 md:gap-16"><div className={index % 2 === 1 ? "md:order-2" : ""}><div className="relative"><SiteImage src={activity.image} alt={activity.title} width={900} height={700} className="aspect-[4/3] size-full object-cover" /><span className="absolute -bottom-5 left-5 bg-primary px-5 py-3 font-display text-3xl font-bold text-primary-foreground">{activity.number}</span></div></div><div className={index % 2 === 1 ? "md:order-1" : ""}><p className="eyebrow">Notre action</p><h2 className="display-title mt-5 text-5xl md:text-6xl">{activity.title}</h2><p className="mt-6 text-sm leading-8 text-muted-foreground">{activity.text}</p><p className="mt-5 text-sm leading-8 text-muted-foreground">Une démarche guidée par l’amour, le respect, la discipline et la recherche de l’excellence.</p></div></article></Reveal>)}</div></section>
    <section className="bg-primary py-16 text-primary-foreground"><div className="section-shell flex flex-col items-start justify-between gap-7 md:flex-row md:items-center"><div><p className="text-xs font-bold uppercase tracking-widest">Votre église, votre équipe, votre talent</p><h2 className="display-title mt-3 text-5xl">Venez sur le terrain.</h2></div><Link to="/contact" className="inline-flex items-center gap-2 border border-primary-foreground px-6 py-4 text-xs font-bold uppercase tracking-widest">Proposer une initiative <ArrowUpRight className="size-4" /></Link></div></section>
  </main>;
}
