import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { articleInputSchema } from "./articles";
export const getPublishedArticles = createServerFn({method:"GET"}).handler(async()=>{
  const {readArticles}=await import("./articles.server");return readArticles(false);
});
export const getPublishedArticle = createServerFn({method:"GET"}).inputValidator((value)=>z.object({slug:z.string().min(3).max(180)}).parse(value)).handler(async({data})=>{
  const {readArticles}=await import("./articles.server");return (await readArticles(false,data))[0]??null;
});
export const getAdminArticles = createServerFn({method:"GET"}).handler(async()=>{
  const {requireAdmin}=await import("./admin-auth.server");await requireAdmin();
  const {readArticles}=await import("./articles.server");return readArticles(true);
});
export const getAdminArticle = createServerFn({method:"GET"}).inputValidator((value)=>z.object({id:z.string().uuid()}).parse(value)).handler(async({data})=>{
  const {requireAdmin}=await import("./admin-auth.server");await requireAdmin();
  const {readArticles}=await import("./articles.server");return (await readArticles(true,data))[0]??null;
});
export const saveArticle = createServerFn({method:"POST"}).inputValidator((value)=>articleInputSchema.parse(value)).handler(async({data})=>{
  const {requireAdmin}=await import("./admin-auth.server");const userId=await requireAdmin();
  const {saveArticleRecord}=await import("./articles.server");return saveArticleRecord(data,userId);
});
export const deleteArticle = createServerFn({method:"POST"}).inputValidator((value)=>z.object({id:z.string().uuid()}).parse(value)).handler(async({data})=>{
  const {requireAdmin}=await import("./admin-auth.server");await requireAdmin();
  const {neonBatch}=await import("./neon.server");await neonBatch([{query:"delete from public.article_images where article_id=$1",params:[data.id]},{query:"delete from public.articles where id=$1",params:[data.id]}]);return {ok:true};
});
