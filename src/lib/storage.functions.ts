import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
export const saveReportageImage = createServerFn({method:"POST"})
  .inputValidator((value)=>z.object({dataUrl:z.string().max(480000).regex(/^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/)}).parse(value))
  .handler(async({data})=>{
    const {requireAdmin}=await import("./admin-auth.server");const userId=await requireAdmin();
    const {neonExecute}=await import("./neon.server");const id=crypto.randomUUID();
    await neonExecute("insert into public.cf_media(id,owner_id,data_url) values($1,$2,$3)",[id,userId,data.dataUrl]);return {path:id};
  });
