import { queryOptions } from "@tanstack/react-query";
import { getAdminArticle, getAdminArticles, getPublishedArticle, getPublishedArticles } from "./articles.functions";
import { yakroLaunchArticle } from "./launch-article";

export const publishedArticlesQuery = queryOptions({
  queryKey: ["articles", "published"],
  queryFn: async () => {
    try {
      const articles = await getPublishedArticles();
      return articles.some((article) => article.slug === yakroLaunchArticle.slug)
        ? articles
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
      return article ?? (slug === yakroLaunchArticle.slug ? yakroLaunchArticle : null);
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
