import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, Clock, MapPin, Share2 } from "lucide-react";
import { toast } from "sonner";
import { ArticleCard } from "@/components/article-card";
import { Reveal } from "@/components/reveal";
import { RouteError, RouteNotFound } from "@/components/route-state";
import { SiteImage } from "@/components/site-image";
import { publishedArticleQuery, publishedArticlesQuery } from "@/lib/queries";
import { formatArticleDate, readingTime } from "@/lib/articles";
import { articleSeo } from "@/lib/seo";
import { resolveArticleCoverImage } from "@/lib/article-media";

export const Route = createFileRoute("/actualites/$slug")({
  loader: async ({ context, params }) => {
    const article = await context.queryClient.ensureQueryData(publishedArticleQuery(params.slug));
    if (!article) throw notFound();
    await context.queryClient.ensureQueryData(publishedArticlesQuery);
    return article;
  },
  head: ({ loaderData }) => loaderData ? articleSeo(loaderData) : { meta: [{ title: "Reportage introuvable | CHRÉTIEN FOOT" }, { name: "robots", content: "noindex, nofollow" }] },
  component: ArticlePage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ArticlePage() {
  const { slug } = Route.useParams();
  const { data } = useSuspenseQuery(publishedArticleQuery(slug));
  const { data: allArticles } = useSuspenseQuery(publishedArticlesQuery);
  if (!data) throw notFound();
  const article = data;
  const related = allArticles.filter((item) => item.id !== article.id).slice(0, 2);
  async function share() {
    const shareData = { title: article.title, text: article.excerpt, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard.writeText(window.location.href); toast.success("Lien du reportage copié"); }
    } catch (error) { if (error instanceof Error && error.name !== "AbortError") toast.error("Le partage n’a pas abouti"); }
  }
  return <main>
    <section className="cinematic-grain relative isolate flex min-h-[78svh] items-end overflow-hidden pb-12 pt-28 md:min-h-[82svh]"><SiteImage src={resolveArticleCoverImage(article)} alt={article.coverAlt} width={1536} height={864} fetchPriority="high" loading="eager" className="slow-zoom absolute inset-0 -z-30 size-full object-cover" /><div className="absolute inset-0 -z-20 bg-linear-to-t from-background via-background/45 to-background/40" /><div className="section-shell"><Link to="/actualites" className="hero-line inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" />Tous les reportages</Link><p className="eyebrow hero-line mt-8">{article.category}</p><h1 className="display-title hero-line-delay mt-4 max-w-6xl text-[clamp(2.8rem,6.5vw,5.8rem)]">{article.title}</h1><div className="hero-line-delay-2 mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm uppercase tracking-wider text-muted-foreground"><time>{formatArticleDate(article.publishedAt, true)}</time><span className="inline-flex items-center gap-1.5"><Clock className="size-4" />{readingTime(article.body)} min de lecture</span><span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />{article.location}</span></div></div></section>
    <article className="section-shell py-14 md:py-20"><div className="mx-auto max-w-3xl"><Reveal><p className="text-lg font-medium leading-8 text-foreground md:text-xl md:leading-9">{article.excerpt}</p><div className="my-8 flex items-center justify-between border-y border-border py-5"><div><p className="text-sm font-bold uppercase tracking-wider">{article.authorName}</p><p className="mt-1 text-sm text-muted-foreground">Rédaction CHRÉTIEN FOOT</p></div><button onClick={share} className="inline-flex items-center gap-2 border border-input px-4 py-3 text-sm font-bold uppercase tracking-wider hover:border-primary"><Share2 className="size-4" />Partager</button></div></Reveal><div className="space-y-6">{article.body.split(/\n\s*\n/).map((paragraph, index) => <Reveal key={`${article.id}-${index}`}><p className="text-[1.0625rem] leading-[1.9] text-muted-foreground md:text-lg">{paragraph}</p></Reveal>)}</div></div>
      {article.images.length > 1 ? <section className="article-gallery mt-16 md:mt-20" aria-label="Galerie photos du reportage"><div className="section-shell mb-7"><p className="eyebrow">En images</p><h2 className="display-title mt-3 text-3xl md:text-4xl">La rencontre <span className="text-primary">en photos.</span></h2></div><div className="article-gallery-window"><div className="article-gallery-track">{[...article.images, ...article.images].map((image, index) => <figure className="article-gallery-card" key={`${image.id}-${index}`}><div className="article-gallery-frame"><SiteImage src={image.imageUrl} alt={image.altText} width={1000} height={700} className="article-gallery-image size-full object-cover" /></div>{image.caption && <figcaption className="mt-3 text-sm leading-6 text-muted-foreground">{image.caption}</figcaption>}</figure>)}</div></div></section> : article.images.length === 1 ? <div className="mt-16">{article.images.slice(0, 1).map((image) => <figure key={image.id}><SiteImage src={image.imageUrl} alt={image.altText} width={1000} height={700} className="aspect-[16/9] w-full object-cover" />{image.caption && <figcaption className="mt-3 text-sm leading-6 text-muted-foreground">{image.caption}</figcaption>}</figure>)}</div> : null}
      <div className="mx-auto mt-16 max-w-3xl border-l-2 border-primary pl-7"><p className="font-display text-3xl font-bold uppercase md:text-4xl">Jésus, notre force.</p><p className="mt-3 text-base leading-7 text-muted-foreground">CHRÉTIEN FOOT — Le terrain de la destinée.</p></div>
    </article>
    {related.length > 0 && <section className="bg-card py-16 md:py-20"><div className="section-shell"><div className="flex items-end justify-between"><div><p className="eyebrow">À suivre</p><h2 className="display-title mt-3 text-3xl md:text-4xl">D’autres histoires</h2></div><Link to="/actualites" className="hidden items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary sm:inline-flex">Tous les reportages <ArrowUpRight className="size-4" /></Link></div><div className="mt-9 grid gap-8 md:grid-cols-2">{related.map((item) => <ArticleCard key={item.id} article={item} />)}</div></div></section>}
  </main>;
}
