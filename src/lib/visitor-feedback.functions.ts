import {createServerFn} from "@tanstack/react-start";
import {z} from "zod";
const visitorFeedbackSchema = z.object({
  visitorType: z.enum(["participant", "volunteer", "church_partner", "visitor"]),
  responses: z.record(z.string(), z.union([z.string().max(300), z.array(z.string().max(300)).max(12)])),
  suggestion: z.string().trim().max(1200).default(""),
  page: z.string().trim().max(300).default("/"),
  trap: z.string().max(100).default(""),
});

export const submitVisitorFeedback=createServerFn({method:"POST"}).inputValidator((value)=>visitorFeedbackSchema.parse(value)).handler(async({data})=>{
  if(data.trap)return {ok:true};
  const {neonExecute}=await import("./neon.server");
  try {await neonExecute("insert into public.visitor_feedback(visitor_type,responses,source_page) values($1,$2::jsonb,$3)",[data.visitorType,{...data.responses,suggestion:data.suggestion},data.page]);return {ok:true};}
  catch {return {ok:false,message:"Votre avis n’a pas pu être enregistré. Réessayez dans un instant."};}
});
