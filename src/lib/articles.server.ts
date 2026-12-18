import { z } from "zod";
import type { Article } from "./articles";
import { neonQuery, neonBatch } from "./neon.server";
import { images } from "./content";

const imageRowSchema = z.object({ id: z.string(), image_url: z.string().nullable(), image_path: z.string().nullable(), alt_text: z.string(), caption: z.string(), sort_order: z.number() });
const rowSchema = z.object({ id: z.string(), slug: z.string(), title: z.string(), excerpt: z.string(), body: z.string(), category: z.string(), location: z.string(), author_name: z.string(), cover_image_url: z.string().nullable(), cover_image_path: z.string().nullable(), cover_alt: z.string(), seo_title: z.string().nullable().default(null), seo_description: z.string().nullable().default(null), og_image_url: z.string().nullable().default(null), status: z.enum(["draft","published"]), is_featured: z.boolean(), published_at: z.string().nullable(), created_at: z.string(), updated_at: z.string(), article_images: z.array(imageRowSchema).default([]) });

export async function readArticles(admin: boolean, value?: { id?: string; slug?: string }) {
  const clause = admin ? "true" : "a.status='published' and a.published_at<=now()";
  const predicate = value?.id ? "and a.id=$1" : value?.slug ? "and a.slug=$1" : "";
  const params = value?.id ? [value.id] : value?.slug ? [value.slug] : [];
  const gallery = value ? "coalesce((select json_agg(i order by i.sort_order) from public.article_images i where i.article_id=a.id),'[]'::json)" : "'[]'::json";
  const rows = await neonQuery(`select a.*, ${gallery} as article_images from public.articles a where ${clause} ${predicate} order by a.published_at desc nulls last,a.id limit ${value ? 1 : admin ? 50 : 12}`, params);
  const parsed = rows.map((row) => rowSchema.parse(row));
  const ids = parsed.flatMap((row) => [row.cover_image_path,...row.article_images.map((image) => image.image_path)]).filter((id): id is string => id !== null && /^[0-9a-f-]{36}$/.test(id));
  // Only images referenced by the articles selected above can reach a visitor.
  const media = ids.length ? await neonQuery("select id,data_url from public.cf_media where id=any($1::uuid[]) limit 100", [ids]) : [];
  const urls = new Map(media.map((row) => { const item=z.object({id:z.string(),data_url:z.string()}).parse(row);return [item.id,item.data_url]; }));
  const resolve = (url: string | null,path: string | null, fallback: string) => path ? urls.get(path) ?? fallback : url?.includes("/__l5e/") ? fallback : url ?? fallback;
  return parsed.map((row): Article => {
    const fallback = row.slug.includes("talent") ? images.talents : row.slug.includes("eglises") ? images.fraternity : images.hero;
    return { id:row.id,slug:row.slug,title:row.title,excerpt:row.excerpt,body:row.body,category:row.category,location:row.location,authorName:row.author_name,coverImage:resolve(row.cover_image_url,row.cover_image_path,fallback),coverImageUrl:row.cover_image_path ? null : resolve(row.cover_image_url,null,fallback),coverImagePath:row.cover_image_path,coverAlt:row.cover_alt,seoTitle:row.seo_title,seoDescription:row.seo_description,ogImageUrl:row.og_image_url,status:row.status,isFeatured:row.is_featured,publishedAt:row.published_at,createdAt:row.created_at,updatedAt:row.updated_at,images:row.article_images.map((image)=>({id:image.id,imageUrl:resolve(image.image_url,image.image_path,fallback),imagePath:image.image_path,altText:image.alt_text,caption:image.caption,sortOrder:image.sort_order})) };
  });
}
export async function saveArticleRecord(data: import("./articles").ArticleInput, userId: string) {
  const id = data.id ?? crypto.randomUUID();
  const paths = [data.coverImagePath,...data.images.map((image)=>image.imagePath)].filter((path): path is string=>path!==null);
  if(paths.length) {
    const rows=await neonQuery("select id from public.cf_media where id=any($1::uuid[]) and owner_id=$2 limit 9",[paths,userId]);
    if(new Set(rows.map((row)=>row["id"])).size!==new Set(paths).size) throw new Error("Une image est introuvable. Ajoutez-la de nouveau.");
  }
  const values={slug:data.slug,title:data.title,excerpt:data.excerpt,body:data.body,category:data.category,location:data.location,author_name:data.authorName,cover_image_url:data.coverImageUrl,cover_image_path:data.coverImagePath,cover_alt:data.coverAlt,seo_title:data.seoTitle,seo_description:data.seoDescription,og_image_url:data.ogImageUrl,status:data.status,is_featured:data.isFeatured,published_at:data.publishedAt};
  const columns=Object.keys(values);
  const fields=columns.join(",");
  const placeholders=columns.map((_,index)=>`$${index+2}`).join(",");
  const params=[id,...Object.values(values),userId];
  const changes=columns.map((column)=>`${column}=excluded.${column}`).join(",");
  await neonBatch([
    ...(data.isFeatured ? [{query:"update public.articles set is_featured=false where is_featured=true and id<>$1",params:[id]}] : []),
    {query:`insert into public.articles(id,${fields},created_by) values($1,${placeholders},$${params.length}) on conflict(id) do update set ${changes},updated_at=now()`,params},
    {query:"delete from public.article_images where article_id=$1",params:[id]},
    ...data.images.map((image,index)=>({query:"insert into public.article_images(article_id,image_url,image_path,alt_text,caption,sort_order) values($1,$2,$3,$4,$5,$6)",params:[id,image.imageUrl,image.imagePath,image.altText,image.caption,index]})),
  ]);
  return {id,slug:data.slug};
}
