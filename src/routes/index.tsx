import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Church, HeartHandshake, Trophy } from "lucide-react";
import { CinematicHero } from "@/components/cinematic-hero";
import { PartnersMarquee } from "@/components/partners-marquee";
import { ArticleCard } from "@/components/article-card";
import { Reveal } from "@/components/reveal";
import { RouteError, RouteNotFound } from "@/components/route-state";
import { activities, images, values } from "@/lib/content";
import { SiteImage } from "@/components/site-image";
import { publishedArticlesQuery } from "@/lib/queries";
import { seoHead } from "@/lib/seo";
import openingVideo from "@/assets/videos/1057880811_1797552233658490.mp4";
import { VisitorFeedback } from "@/components/visitor-feedback";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publishedArticlesQuery),
  head: () => seoHead({ title: "CHRÉTIEN FOOT | Football, foi et jeunesse à Yamoussoukro", description: "Découvrez CHRÉTIEN FOOT, ses reportages, ses actions et sa mission d’évangélisation par le football. Une initiative pour rassembler et accompagner la jeunesse autour de Jésus-Christ.", path: "/", image: "/images/og-chretien-foot.svg", video: openingVideo }),
  component: HomePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function HomePage() {
  const { data: articles } = useSuspenseQuery(publishedArticlesQuery);
  const featured = articles.find((article) => article.isFeatured) ?? articles[0];
  const latest = articles.filter((article) => article.id !== featured?.id).slice(0, 3);
  return <main>
    <CinematicHero />
    <section className="overflow-hidden border-y border-border py-5" aria-label="Nos valeurs"><div className="marquee-track flex gap-8 font-display text-2xl font-bold uppercase tracking-wide">{[...values, ...values].map((value, index) => <span key={`${value.name}-${index}`} className="flex items-center gap-8 whitespace-nowrap">{value.name}<span className="text-primary">✦</span></span>)}</div></section>
    <section className="section-shell py-24 md:py-32">
      <Reveal><div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-20"><div><p className="eyebrow">Notre raison d’être</p><h2 className="display-title mt-6 text-6xl md:text-8xl">Plus qu’un<br /><span className="text-primary">match.</span></h2></div><div className="flex flex-col justify-end"><p className="text-xl font-medium leading-9">Nous croyons que le football peut être un véritable pont entre la jeunesse et Jésus-Christ.</p><p className="mt-6 text-sm leading-8 text-muted-foreground">Nous ne voulons pas seulement former de bons footballeurs, mais contribuer à former une génération attachée à Dieu, responsable et utile à la société.</p><Link to="/mission" className="mt-7 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-primary">Découvrir la vision <ArrowUpRight className="size-4" /></Link></div></div></Reveal>
      <div className="mt-16 grid gap-5 md:grid-cols-3">
        {[{ icon: Church, title: "Rassembler", text: "Les jeunes et les églises autour d’une même espérance." }, { icon: HeartHandshake, title: "Transformer", text: "Les cœurs par la foi, l’amour et la fraternité." }, { icon: Trophy, title: "Accompagner", text: "Les talents avec discipline et excellence." }].map((item, index) => <Reveal key={item.title} delay={index * 100}><div className="h-full border border-border bg-card p-7"><item.icon className="size-8 text-primary" /><h3 className="mt-8 font-display text-3xl font-bold uppercase">{item.title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{item.text}</p></div></Reveal>)}
      </div>
    </section>
    {featured && <section className="bg-card py-24 md:py-32"><div className="section-shell"><Reveal><div className="mb-12 flex items-end justify-between gap-6"><div><p className="eyebrow">À la une</p><h2 className="display-title mt-5 text-6xl md:text-7xl">Le grand<br />reportage</h2></div><Link to="/actualites" className="hidden items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary sm:inline-flex">Tout voir <ArrowUpRight className="size-4" /></Link></div></Reveal><Reveal><ArticleCard article={featured} featured /></Reveal>{latest.length > 0 && <div className="mt-20 grid gap-10 md:grid-cols-3">{latest.map((article, index) => <Reveal key={article.id} delay={index * 80}><ArticleCard article={article} /></Reveal>)}</div>}</div></section>}
    <section className="section-shell py-24 md:py-32"><Reveal><div className="grid items-center gap-12 md:grid-cols-2"><div className="relative"><SiteImage src={images.fraternity} alt="Cercle de prière entre joueurs" width={1536} height={864} className="aspect-[4/3] size-full object-cover" /><div className="absolute -bottom-5 -right-3 bg-primary p-6 text-primary-foreground md:-right-6"><p className="font-display text-4xl font-bold uppercase">Une même foi</p><p className="mt-1 text-xs uppercase tracking-widest">Des parcours différents</p></div></div><div><p className="eyebrow">Sur et autour du terrain</p><h2 className="display-title mt-6 text-6xl md:text-7xl">Des actions qui<br /><span className="text-primary">nous unissent.</span></h2><div className="mt-8 space-y-5">{activities.slice(0, 4).map((activity) => <div key={activity.number} className="flex gap-5 border-b border-border pb-4"><span className="text-xs font-bold text-primary">{activity.number}</span><div><h3 className="font-display text-2xl font-semibold uppercase">{activity.title}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{activity.text}</p></div></div>)}</div><Link to="/activites" className="mt-8 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">Toutes nos activités <ArrowUpRight className="size-4" /></Link></div></div></Reveal></section>
    <section className="section-shell py-16 md:py-20"><Reveal><div className="mb-8"><p className="eyebrow">Avec nous</p><h2 className="display-title mt-5 text-5xl md:text-6xl">Une vision portée <span className="text-primary">ensemble.</span></h2></div><PartnersMarquee compact /></Reveal></section>
    <section className="relative isolate overflow-hidden py-28 text-center"><SiteImage src={images.hero} alt="" width={1536} height={864} className="absolute inset-0 -z-20 size-full object-cover" /><div className="absolute inset-0 -z-10 bg-background/85" /><Reveal><div className="section-shell"><p className="eyebrow">Yakro 2027</p><h2 className="display-title mx-auto mt-6 max-w-4xl text-6xl md:text-8xl">Le terrain de la <span className="text-primary">destinée.</span></h2><p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-muted-foreground">Églises, entreprises, institutions et personnes de bonne volonté : devenons ensemble les acteurs de cette vision.</p><Link to="/sengager" className="mt-8 inline-flex items-center gap-3 bg-primary px-7 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground">Rejoindre le mouvement <ArrowUpRight className="size-4" /></Link></div></Reveal></section>
    <VisitorFeedback />
    <section className="section-shell py-20 md:py-28" aria-labelledby="merci-titre"><Reveal><div className="mx-auto max-w-4xl text-center"><p className="eyebrow">Merci</p><h2 id="merci-titre" className="display-title mt-6 text-6xl md:text-8xl">Cette vision se construit <span className="text-primary">ensemble.</span></h2><p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-muted-foreground">À chaque jeune, famille, église, partenaire et personne qui nous accompagne : merci pour votre confiance et votre engagement. Continuons à faire du football un chemin de foi, d’unité et d’espérance.</p></div></Reveal><Reveal delay={120}><div className="mx-auto mt-12 max-w-5xl overflow-hidden bg-card"><video controls playsInline preload="metadata" poster={images.hero} className="aspect-video w-full bg-black object-cover" aria-label="Vidéo de présentation de CHRÉTIEN FOOT"><source src={openingVideo} type="video/mp4" />Votre navigateur ne prend pas en charge la lecture vidéo.</video></div></Reveal></section>
  </main>;
}
