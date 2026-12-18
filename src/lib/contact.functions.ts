import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
export const contactInputSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom").max(100),
  email: z.string().trim().email("Indiquez une adresse e-mail valide").max(255),
  organisation: z.string().trim().max(140),
  subject: z.string().trim().min(2).max(140),
  message: z.string().trim().min(20, "Votre message doit contenir au moins 20 caractères").max(2000),
  trap: z.string().max(100),
});

export const submitContact = createServerFn({method:"POST"}).inputValidator((value)=>contactInputSchema.parse(value)).handler(async({data})=>{
  if(data.trap)return {ok:true};
  const {neonExecute}=await import("./neon.server");
  try {await neonExecute("insert into public.contact_submissions(name,email,organisation,subject,message) values($1,$2,$3,$4,$5)",[data.name,data.email,data.organisation,data.subject,data.message]);return {ok:true};}
  catch {return {ok:false,message:"Votre message n’a pas pu être enregistré. Réessayez ou contactez-nous par téléphone."};}
});
const messageSchema=z.object({id:z.string(),name:z.string(),email:z.string(),organisation:z.string(),subject:z.string(),message:z.string(),status:z.enum(["new","read","archived"]),created_at:z.string()});
export const getContactMessages=createServerFn({method:"GET"}).handler(async()=>{
  const {requireAdmin}=await import("./admin-auth.server");await requireAdmin();
  const {neonQuery}=await import("./neon.server");return (await neonQuery("select * from public.contact_submissions order by created_at desc,id limit 100")).map((row)=>messageSchema.parse(row));
});
export const updateContactStatus=createServerFn({method:"POST"}).inputValidator((value)=>z.object({id:z.string().uuid(),status:z.enum(["new","read","archived"])}).parse(value)).handler(async({data})=>{
  const {requireAdmin}=await import("./admin-auth.server");await requireAdmin();
  const {neonExecute}=await import("./neon.server");await neonExecute("update public.contact_submissions set status=$1 where id=$2",[data.status,data.id]);return {ok:true};
});
