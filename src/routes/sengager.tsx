import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Church, HandHeart, ShieldCheck, Users } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { images } from "@/lib/content";

export const Route = createFileRoute("/sengager")({
  head: () => ({ meta: [{ title: "S’engager avec CHRÉTIEN FOOT" }, { name: "description", content: "Jeune, église, bénévole ou partenaire : trouvez votre place dans la vision CHRÉTIEN FOOT." }, { property: "og:title", content: "Devenez acteur de la vision CHRÉTIEN FOOT" }, { property: "og:description", content: "Ensemble, faisons du football un instrument de foi, de paix et d’unité." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: EngagePage,
});

function EngagePage() {
  const paths = [{ icon: Users, title: "Je suis un jeune", text: "Rejoindre une activité, progresser dans le sport et rencontrer d’autres jeunes dans un cadre chrétien.", subject: "Je souhaite rejoindre les activités" }, { icon: Church, title: "Nous sommes une église", text: "Proposer une équipe, accueillir une rencontre ou construire une collaboration entre communautés.", subject: "Proposer une participation d’église" }, { icon: HandHeart, title: "Je veux servir", text: "Mettre son temps, son écoute ou ses compétences au service de l’organisation et de la jeunesse.", subject: "Devenir bénévole" }, { icon: ShieldCheck, title: "Nous voulons soutenir", text: "Entreprises et institutions peuvent accompagner les événements, la formation et les actions sociales.", subject: "Proposer un partenariat" }];
  return <main><PageHero eyebrow="Une place pour chacun" title="Entrez dans" accent="la vision." description="La mission avance avec des personnes de bonne volonté. Choisissez votre manière de contribuer et commencez la conversation." image={images.youth} />
    <section className="section-shell py-24"><div className="grid gap-6 md:grid-cols-2">{paths.map((path, index) => <Reveal key={path.title} delay={index * 70}><article className="flex h-full flex-col border border-border bg-card p-8"><path.icon className="size-9 text-primary" /><h2 className="mt-7 font-display text-4xl font-bold uppercase">{path.title}</h2><p className="mt-4 grow text-sm leading-8 text-muted-foreground">{path.text}</p><Link to="/contact" search={{ sujet: path.subject }} className="mt-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">Faire le premier pas <ArrowUpRight className="size-4" /></Link></article></Reveal>)}</div></section>
    <section className="bg-primary py-20 text-primary-foreground"><Reveal><div className="section-shell text-center"><p className="text-xs font-bold uppercase tracking-widest">Notre prière et notre ambition</p><h2 className="display-title mx-auto mt-5 max-w-4xl text-5xl md:text-7xl">Ensemble, les âmes reviendront à Jésus-Christ.</h2></div></Reveal></section>
  </main>;
}
