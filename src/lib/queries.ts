import { queryOptions } from "@tanstack/react-query";
import { getAdminArticle, getAdminArticles, getPublishedArticle, getPublishedArticles } from "./articles.functions";

export const publishedArticlesQuery = queryOptions({
  queryKey: ["articles", "published"],
  queryFn: async () => {
    try {
      return await getPublishedArticles();
    } catch (error) {
      console.error("Impossible de charger les reportages publiés :", error);
      return [];
    }
  },
  staleTime: 60_000,
});

export const publishedArticleQuery = (slug: string) => queryOptions({
  queryKey: ["articles", "published", slug],
  queryFn: async () => {
    try {
      return await getPublishedArticle({ data: { slug } });
    } catch (error) {
      console.error("Impossible de charger ce reportage :", error);
      return null;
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
