import { queryOptions } from "@tanstack/react-query";
import { getAdminArticle, getAdminArticles, getPublishedArticle, getPublishedArticles } from "./articles.functions";
import { yakroLaunchArticle } from "./launch-article";

function normalizePublishedArticle(article: typeof yakroLaunchArticle) {
  if (article.slug !== yakroLaunchArticle.slug) return article;
  return {
    ...article,
    title: yakroLaunchArticle.title,
    excerpt: yakroLaunchArticle.excerpt,
    body: yakroLaunchArticle.body,
    authorName: yakroLaunchArticle.authorName,
    coverImage: yakroLaunchArticle.coverImage,
    coverImageUrl: yakroLaunchArticle.coverImageUrl,
    coverImagePath: null,
    coverAlt: yakroLaunchArticle.coverAlt,
    seoTitle: yakroLaunchArticle.seoTitle,
    seoDescription: yakroLaunchArticle.seoDescription,
    ogImageUrl: yakroLaunchArticle.ogImageUrl,
    images: yakroLaunchArticle.images,
  };
}

export const publishedArticlesQuery = queryOptions({
  queryKey: ["articles", "published"],
  queryFn: async () => {
    try {
      const articles = await getPublishedArticles();
      const launchExists = articles.some((article) => article.slug === yakroLaunchArticle.slug);
      return launchExists
        ? articles.map((article) => normalizePublishedArticle(article as typeof yakroLaunchArticle))
        : [yakroLaunchArticle, ...articles];
    } catch (error) {
      console.error("Impossible de charger les reportages publiés :", error);
      return [yakroLaunchArticle];
    }
  },
  staleTime: 60_000,
});

export const publishedArticleQuery = (slug: string) => queryOptions({
  queryKey: ["articles", "published", slug],
  queryFn: async () => {
    try {
      const article = await getPublishedArticle({ data: { slug } });
      if (!article) return slug === yakroLaunchArticle.slug ? yakroLaunchArticle : null;
      return normalizePublishedArticle(article as typeof yakroLaunchArticle);
    } catch (error) {
      console.error("Impossible de charger ce reportage :", error);
      return slug === yakroLaunchArticle.slug ? yakroLaunchArticle : null;
    }
  },
  staleTime: 60_000,
});

export const adminArticlesQuery = queryOptions({
  queryKey: ["articles", "admin"],
  queryFn: () => getAdminArticles(),
  staleTime: 15_000,
});

export const adminArticleQuery = (id: string) => queryOptions({
  queryKey: ["articles", "admin", id],
  queryFn: () => getAdminArticle({ data: { id } }),
  staleTime: 15_000,
});
