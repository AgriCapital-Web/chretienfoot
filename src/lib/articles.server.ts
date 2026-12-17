import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database, Tables } from "@/integrations/supabase/types";
import type { Article, ArticleImage } from "./articles";

export type ArticleRow = Tables<"articles"> & {
  article_images: Tables<"article_images">[] | null;
};

export function createPublicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Le service de contenu est indisponible");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(input instanceof Request ? input.headers : undefined);
        if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value));
        if (headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

async function signedImage(
  client: SupabaseClient<Database>,
  sourceUrl: string | null,
  sourcePath: string | null,
) {
  if (sourceUrl) return sourceUrl;
  if (!sourcePath) return "";
  const { data, error } = await client.storage.from("reportages").createSignedUrl(sourcePath, 604800);
  return error ? "" : data.signedUrl;
}

export async function mapArticleRows(
  rows: ArticleRow[],
  client: SupabaseClient<Database>,
): Promise<Article[]> {
  return Promise.all(rows.map(async (row) => {
    const coverImage = await signedImage(client, row.cover_image_url, row.cover_image_path);
    const sourceImages = row.article_images ?? [];
    const images: ArticleImage[] = await Promise.all(sourceImages.map(async (image) => ({
      id: image.id,
      imageUrl: await signedImage(client, image.image_url, image.image_path),
      imagePath: image.image_path,
      altText: image.alt_text,
      caption: image.caption,
      sortOrder: image.sort_order,
    })));
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt,
      body: row.body,
      category: row.category,
      location: row.location,
      authorName: row.author_name,
      coverImage,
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
  }));
}
