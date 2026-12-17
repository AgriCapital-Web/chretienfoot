import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Search, X } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ArticleCard } from "@/components/article-card";
import { Reveal } from "@/components/reveal";
import { RouteError, RouteNotFound } from "@/components/route-state";
import { publishedArticlesQuery } from "@/lib/queries";
import { images } from "@/lib/content";

export const Route = createFileRoute("/actualites/")({
  validateSearch: z.object({ q: z.string().optional(), categorie: z.string().optional() }),
  loaderDeps: ({ search }) => ({ q: search.q, categorie: search.categorie }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publishedArticlesQuery),
  head: () => ({ meta: [{ title: "Actualités & reportages — CHRÉTIEN FOOT" }, { name: "description", content: "Suivez les reportages, rencontres, actions et temps forts de CHRÉTIEN FOOT à Yamoussoukro." }, { property: "og:title", content: "Les reportages de CHRÉTIEN FOOT" }, { property: "og:description", content: "Des histoires de foi, de jeunesse et de fraternité, sur le terrain et au-delà." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: NewsPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function NewsPage() {
  const { data: articles } = useSuspenseQuery(publishedArticlesQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const categories = [...new Set(articles.map((article) => article.category))];
  const query = (search.q ?? "").toLocaleLowerCase("fr");
  const filtered = articles.filter((article) => (!search.categorie || article.category === search.categorie) && (!query || `${article.title} ${article.excerpt} ${article.body}`.toLocaleLowerCase("fr").includes(query)));
  return <main><PageHero eyebrow="Le journal du mouvement" title="Des vies." accent="Des histoires." description="Reportages, rencontres et temps forts : entrez dans la réalité de CHRÉTIEN FOOT, image par image." image={images.fraternity} />
    <section className="section-shell py-16 md:py-24"><div className="flex flex-col gap-5 border-b border-border pb-8 lg:flex-row lg:items-center lg:justify-between"><div className="flex flex-wrap gap-2"><button onClick={() => navigate({ to: ".", search: (prev) => ({ ...prev, categorie: undefined }) })} className={`border px-4 py-2 text-xs font-bold uppercase tracking-wider ${!search.categorie ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>Tous</button>{categories.map((category) => <button key={category} onClick={() => navigate({ to: ".", search: (prev) => ({ ...prev, categorie: category }) })} className={`border px-4 py-2 text-xs font-bold uppercase tracking-wider ${search.categorie === category ? "border-primary bg-primary text-primary-foreground" : "border-input"}`}>{category}</button>)}</div><label className="relative block lg:w-80"><span className="sr-only">Rechercher un reportage</span><Search className="absolute left-4 top-3.5 size-4 text-muted-foreground" /><input value={search.q ?? ""} onChange={(event) => navigate({ to: ".", search: (prev) => ({ ...prev, q: event.target.value || undefined }) })} className="w-full border border-input bg-card py-3 pl-11 pr-10 text-sm outline-hidden focus:border-primary" placeholder="Rechercher…" />{search.q && <button aria-label="Effacer la recherche" onClick={() => navigate({ to: ".", search: (prev) => ({ ...prev, q: undefined }) })} className="absolute right-3 top-3.5"><X className="size-4" /></button>}</label></div>
      {filtered.length > 0 ? <div className="mt-12 grid gap-x-7 gap-y-14 md:grid-cols-2 lg:grid-cols-3">{filtered.map((article, index) => <Reveal key={article.id} delay={(index % 3) * 70}><ArticleCard article={article} /></Reveal>)}</div> : <div className="py-24 text-center"><h2 className="font-display text-4xl font-bold uppercase">Aucun reportage trouvé.</h2><p className="mt-4 text-sm text-muted-foreground">Essayez une autre recherche ou affichez toutes les rubriques.</p><button onClick={() => navigate({ to: ".", search: {} })} className="mt-6 text-xs font-bold uppercase tracking-widest text-primary">Tout afficher</button></div>}
    </section></main>;
}
