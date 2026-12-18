import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createReportageUpload } from "./storage.server";

export const createReportageUploadUrl = createServerFn({ method: "POST" })
  .inputValidator((value) => z.object({
    contentType: z.enum(["image/webp"]),
  }).parse(value))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const key = `${context.userId}/${crypto.randomUUID()}.webp`;
    return createReportageUpload(key, data.contentType);
  });
