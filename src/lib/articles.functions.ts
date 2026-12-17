import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { articleInputSchema } from "./articles";

async function assertAdmin(client: SupabaseClient<Database>, userId: string) {
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || data !== true) throw new Error("Accès réservé à l’administrateur");
}

export const getPublishedArticles = createServerFn({ method: "GET" }).handler(async () => {
  const { createPublicClient } = await import("./articles.server");
  const client = createPublicClient();
  const { data, error } = await client
    .from("articles")
    .select("*, article_images(*)")
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .order("id")
    .limit(30);
  if (error) throw new Error("Les reportages ne peuvent pas être chargés");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { mapArticleRows } = await import("./articles.server");
  return mapArticleRows(data, supabaseAdmin);
});

export const getPublishedArticle = createServerFn({ method: "GET" })
  .inputValidator((value) => z.object({ slug: z.string().trim().min(3).max(180) }).parse(value))
  .handler(async ({ data }) => {
    const { createPublicClient, mapArticleRows } = await import("./articles.server");
    const client = createPublicClient();
    const { data: row, error } = await client
      .from("articles")
      .select("*, article_images(*)")
      .eq("slug", data.slug)
      .eq("status", "published")
      .lte("published_at", new Date().toISOString())
      .maybeSingle();
    if (error) throw new Error("Le reportage ne peut pas être chargé");
    if (!row) return null;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const articles = await mapArticleRows([row], supabaseAdmin);
    return articles[0] ?? null;
  });

export const getAdminArticles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("articles")
      .select("*, article_images(*)")
      .order("updated_at", { ascending: false })
      .order("id")
      .limit(100);
    if (error) throw new Error("Les contenus ne peuvent pas être chargés");
    const { mapArticleRows } = await import("./articles.server");
    return mapArticleRows(data, context.supabase);
  });

export const getAdminArticle = createServerFn({ method: "GET" })
  .inputValidator((value) => z.object({ id: z.string().uuid() }).parse(value))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("articles")
      .select("*, article_images(*)")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error("Le contenu ne peut pas être chargé");
    if (!row) return null;
    const { mapArticleRows } = await import("./articles.server");
    const articles = await mapArticleRows([row], context.supabase);
    return articles[0] ?? null;
  });

export const saveArticle = createServerFn({ method: "POST" })
  .inputValidator((value) => articleInputSchema.parse(value))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const previous = data.id
      ? await context.supabase.from("articles").select("cover_image_path, article_images(image_path)").eq("id", data.id).single()
      : null;
    const values = {
      slug: data.slug,
      title: data.title,
      excerpt: data.excerpt,
      body: data.body,
      category: data.category,
      location: data.location,
      author_name: data.authorName,
      cover_image_url: data.coverImageUrl,
      cover_image_path: data.coverImagePath,
      cover_alt: data.coverAlt,
      seo_title: data.seoTitle,
      seo_description: data.seoDescription,
      og_image_url: data.ogImageUrl,
      status: data.status,
      is_featured: data.isFeatured,
      published_at: data.publishedAt,
      updated_at: new Date().toISOString(),
    };
    const result = data.id
      ? await context.supabase.from("articles").update(values).eq("id", data.id).select("id, slug").single()
      : await context.supabase.from("articles").insert({ ...values, created_by: context.userId }).select("id, slug").single();
    if (result.error || !result.data) {
      const duplicate = result.error?.code === "23505";
      throw new Error(duplicate ? "Cette adresse d’article existe déjà. Modifiez le titre." : "L’article n’a pas pu être enregistré");
    }
    const articleId = result.data.id;
    if (data.isFeatured) {
      await context.supabase.from("articles").update({ is_featured: false }).neq("id", articleId).eq("is_featured", true);
    }
    if (data.id) {
      const { error } = await context.supabase.from("article_images").delete().eq("article_id", articleId);
      if (error) throw new Error("La galerie n’a pas pu être mise à jour");
    }
    if (data.images.length > 0) {
      const { error } = await context.supabase.from("article_images").insert(data.images.map((image, index) => ({
        article_id: articleId,
        image_url: image.imageUrl,
        image_path: image.imagePath,
        alt_text: image.altText,
        caption: image.caption,
        sort_order: index,
      })));
      if (error) throw new Error("La galerie n’a pas pu être enregistrée");
    }
    if (previous?.data) {
      const retained = new Set([data.coverImagePath, ...data.images.map((image) => image.imagePath)].filter((path) => path !== null));
      const obsolete = [previous.data.cover_image_path, ...previous.data.article_images.map((image) => image.image_path)]
        .filter((path): path is string => path !== null && !retained.has(path));
      if (obsolete.length > 0) await context.supabase.storage.from("reportages").remove(obsolete);
    }
    return { id: articleId, slug: result.data.slug };
  });

export const deleteArticle = createServerFn({ method: "POST" })
  .inputValidator((value) => z.object({ id: z.string().uuid() }).parse(value))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: article, error: readError } = await context.supabase
      .from("articles").select("cover_image_path, article_images(image_path)").eq("id", data.id).single();
    if (readError) throw new Error("L’article est introuvable");
    const { error } = await context.supabase.from("articles").delete().eq("id", data.id);
    if (error) throw new Error("L’article n’a pas pu être supprimé");
    const paths = [
      article.cover_image_path,
      ...article.article_images.map((image) => image.image_path),
    ].filter((path): path is string => path !== null);
    if (paths.length > 0) await context.supabase.storage.from("reportages").remove(paths);
    return { ok: true };
  });
