import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { formatArticleDate, readingTime, type Article } from "@/lib/articles";
import { cn } from "@/lib/utils";
import { SiteImage } from "./site-image";
import { resolveArticleCoverImage } from "@/lib/article-media";

export function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  return (
    <article className={cn("group", featured && "md:grid md:grid-cols-[1.45fr_1fr] md:items-center md:gap-12")}>
      <Link to="/actualites/$slug" params={{ slug: article.slug }} className={cn("relative block overflow-hidden bg-muted", featured ? "aspect-[16/10]" : "aspect-[4/3]")}>
        <SiteImage src={resolveArticleCoverImage(article)} alt={article.coverAlt} width={900} height={650} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-linear-to-t from-background/65 to-transparent" />
        <span className="absolute left-4 top-4 bg-primary px-3 py-2 text-[0.62rem] font-extrabold uppercase tracking-widest text-primary-foreground">{article.category}</span>
      </Link>
      <div className={cn("pt-5", featured && "md:pt-0")}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.65rem] uppercase tracking-wider text-muted-foreground">
          <time dateTime={article.publishedAt ?? undefined}>{formatArticleDate(article.publishedAt)}</time>
          <span className="inline-flex items-center gap-1"><Clock className="size-3" />{readingTime(article.body)} min</span>
          {featured && <span className="inline-flex items-center gap-1"><MapPin className="size-3" />{article.location}</span>}
        </div>
        <h2 className={cn("mt-3 font-display font-bold uppercase leading-[0.98]", featured ? "text-4xl md:text-5xl" : "text-3xl")}>
          <Link to="/actualites/$slug" params={{ slug: article.slug }} className="transition-colors hover:text-primary">{article.title}</Link>
        </h2>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">{article.excerpt}</p>
        <Link to="/actualites/$slug" params={{ slug: article.slug }} className="mt-5 inline-flex items-center gap-2 text-[0.68rem] font-extrabold uppercase tracking-widest text-primary">Lire le reportage <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-1" /></Link>
      </div>
    </article>
  );
}
