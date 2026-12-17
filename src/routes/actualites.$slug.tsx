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

export const Route = createFileRoute("/actualites/$slug")({
  loader: async ({ context, params }) => {
    const article = await context.queryClient.ensureQueryData(publishedArticleQuery(params.slug));
    if (!article) throw notFound();
    await context.queryClient.ensureQueryData(publishedArticlesQuery);
    return article;
  },
  head: ({ loaderData }) => ({ meta: [
    { title: loaderData ? `${loaderData.title} — CHRÉTIEN FOOT` : "Reportage — CHRÉTIEN FOOT" },
    { name: "description", content: loaderData?.excerpt ?? "Reportage CHRÉTIEN FOOT." },
    { property: "og:title", content: loaderData?.title ?? "Reportage CHRÉTIEN FOOT" },
    { property: "og:description", content: loaderData?.excerpt ?? "Reportage CHRÉTIEN FOOT." },
    { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" },
    ...(loaderData?.coverImage.startsWith("https://") ? [{ property: "og:image", content: loaderData.coverImage }, { name: "twitter:image", content: loaderData.coverImage }] : []),
    ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
  ] }),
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
    <section className="cinematic-grain relative isolate flex min-h-[92svh] items-end overflow-hidden pb-14 pt-32"><SiteImage src={article.coverImage} alt={article.coverAlt} width={1536} height={864} fetchPriority="high" loading="eager" className="slow-zoom absolute inset-0 -z-30 size-full object-cover" /><div className="absolute inset-0 -z-20 bg-linear-to-t from-background via-background/45 to-background/40" /><div className="section-shell"><Link to="/actualites" className="hero-line inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary"><ArrowLeft className="size-4" />Tous les reportages</Link><p className="eyebrow hero-line mt-10">{article.category}</p><h1 className="display-title hero-line-delay mt-5 max-w-6xl text-[clamp(3.8rem,9vw,8rem)]">{article.title}</h1><div className="hero-line-delay-2 mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs uppercase tracking-wider text-muted-foreground"><time>{formatArticleDate(article.publishedAt, true)}</time><span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{readingTime(article.body)} min de lecture</span><span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{article.location}</span></div></div></section>
    <article className="section-shell py-16 md:py-24"><div className="mx-auto max-w-3xl"><Reveal><p className="text-xl font-medium leading-9 text-foreground md:text-2xl md:leading-10">{article.excerpt}</p><div className="my-10 flex items-center justify-between border-y border-border py-5"><div><p className="text-xs font-bold uppercase tracking-wider">{article.authorName}</p><p className="mt-1 text-xs text-muted-foreground">Rédaction CHRÉTIEN FOOT</p></div><button onClick={share} className="inline-flex items-center gap-2 border border-input px-4 py-3 text-xs font-bold uppercase tracking-wider hover:border-primary"><Share2 className="size-4" />Partager</button></div></Reveal><div className="space-y-7">{article.body.split(/\n\s*\n/).map((paragraph, index) => <Reveal key={`${article.id}-${index}`}><p className="text-base leading-9 text-muted-foreground">{paragraph}</p></Reveal>)}</div></div>
      {article.images.length > 0 && <div className="mt-20 grid gap-6 md:grid-cols-2">{article.images.map((image, index) => <Reveal key={image.id} className={index === 0 && article.images.length % 2 === 1 ? "md:col-span-2" : ""}><figure><SiteImage src={image.imageUrl} alt={image.altText} width={1000} height={700} className="aspect-[4/3] size-full object-cover" />{image.caption && <figcaption className="mt-3 text-xs leading-6 text-muted-foreground">{image.caption}</figcaption>}</figure></Reveal>)}</div>}
      <div className="mx-auto mt-20 max-w-3xl border-l-2 border-primary pl-7"><p className="font-display text-4xl font-bold uppercase">Jésus, notre force.</p><p className="mt-3 text-sm leading-7 text-muted-foreground">CHRÉTIEN FOOT — Le terrain de la destinée.</p></div>
    </article>
    {related.length > 0 && <section className="bg-card py-20"><div className="section-shell"><div className="flex items-end justify-between"><div><p className="eyebrow">À suivre</p><h2 className="display-title mt-4 text-5xl">D’autres histoires</h2></div><Link to="/actualites" className="hidden items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary sm:inline-flex">Tous les reportages <ArrowUpRight className="size-4" /></Link></div><div className="mt-10 grid gap-8 md:grid-cols-2">{related.map((item) => <ArticleCard key={item.id} article={item} />)}</div></div></section>}
  </main>;
}
