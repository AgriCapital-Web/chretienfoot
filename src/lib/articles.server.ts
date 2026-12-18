import { createPublicClient } from "@/integrations/supabase/client.server";
import type { Database, Tables } from "@/integrations/supabase/types";
import type { Article, ArticleImage } from "./articles";

export type ArticleRow = Tables<"articles"> & {
  article_images: Tables<"article_images">[] | null;
};

export { createPublicClient };

function resolveImage(sourceUrl: string | null, sourcePath: string | null) {
  if (sourceUrl) return sourceUrl;
  if (sourcePath?.startsWith("/")) return sourcePath;
  const endpoint = process.env["AWS_ENDPOINT_URL_S3"];
  return sourcePath && endpoint ? `${endpoint}/reportages/${sourcePath}` : "";
}

export async function mapArticleRows(rows: ArticleRow[]): Promise<Article[]> {
  return rows.map((row) => {
    const images: ArticleImage[] = (row.article_images ?? []).map((image) => ({
      id: image.id,
      imageUrl: resolveImage(image.image_url, image.image_path),
      imagePath: image.image_path,
      altText: image.alt_text,
      caption: image.caption,
      sortOrder: image.sort_order,
    }));
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt,
      body: row.body,
      category: row.category,
      location: row.location,
      authorName: row.author_name,
      coverImage: resolveImage(row.cover_image_url, row.cover_image_path),
      coverImageUrl: row.cover_image_url,
      coverImagePath: row.cover_image_path,
      coverAlt: row.cover_alt,
      seoTitle: row.seo_title,
      seoDescription: row.seo_description,
      ogImageUrl: row.og_image_url,
      status: row.status,
      isFeatured: row.is_featured,
      publishedAt: row.published_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      images: images.toSorted((a, b) => a.sortOrder - b.sortOrder),
    };
  });
}
