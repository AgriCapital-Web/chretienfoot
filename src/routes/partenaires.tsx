import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { PartnersMarquee } from "@/components/partners-marquee";
import { Reveal } from "@/components/reveal";
import { images } from "@/lib/content";

export const Route = createFileRoute("/partenaires")({
  head: () => ({ meta: [{ title: "Nos partenaires — CHRÉTIEN FOOT" }, { name: "description", content: "Églises, entreprises et institutions : découvrez les partenaires de la vision CHRÉTIEN FOOT." }, { property: "og:title", content: "Les partenaires de CHRÉTIEN FOOT" }, { property: "og:description", content: "Devenons ensemble les acteurs de cette vision pour la jeunesse." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: PartnersPage,
});

function PartnersPage() {
  return (
    <main>
      <PageHero eyebrow="Bâtir ensemble" title="Une vision" accent="à partager." description="CHRÉTIEN FOOT avance avec celles et ceux qui veulent donner à la jeunesse des repères, des opportunités et une espérance." image={images.youth} />
      <section className="section-shell py-24">
        <Reveal>
          <p className="eyebrow">Ils sont associés à la vision</p>
          <h2 className="display-title mt-5 text-5xl md:text-7xl">Des partenaires<br /><span className="text-primary">en mouvement.</span></h2>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-muted-foreground">Leur présence à nos côtés contribue à faire vivre les actions de CHRÉTIEN FOOT et à porter cette vision auprès de la jeunesse.</p>
          <div className="mt-12"><PartnersMarquee /></div>
        </Reveal>
      </section>
      <section className="bg-card py-20">
        <Reveal>
          <div className="section-shell grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div><p className="eyebrow">Entreprises • Institutions • Églises</p><h2 className="display-title mt-5 max-w-4xl text-5xl md:text-7xl">Devenez acteur de cette vision.</h2><p className="mt-5 max-w-2xl text-sm leading-8 text-muted-foreground">Soutenez les rencontres sportives, la formation des jeunes, les actions sociales et les initiatives qui créent du lien.</p></div>
            <Link to="/contact" search={{ sujet: "Proposer un partenariat" }} className="inline-flex items-center gap-2 bg-primary px-6 py-4 text-xs font-bold uppercase tracking-widest text-primary-foreground">Parlons partenariat <ArrowUpRight className="size-4" /></Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
