import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const visitorFeedbackSchema = z.object({
  visitorType: z.enum(["participant", "volunteer", "church_partner", "visitor"]),
  responses: z.record(z.string(), z.union([z.string().max(300), z.array(z.string().max(300)).max(12)])),
  suggestion: z.string().trim().max(1200).default(""),
  page: z.string().trim().max(300).default("/"),
  trap: z.string().max(100).default(""),
});

export const submitVisitorFeedback = createServerFn({ method: "POST" })
  .inputValidator((value) => visitorFeedbackSchema.parse(value))
  .handler(async ({ data }) => {
    if (data.trap) return { ok: true };
    const { createPublicClient } = await import("@/integrations/supabase/client.server");
    const supabaseAdmin = createPublicClient();
    const client = supabaseAdmin as unknown as {
      from: (table: string) => {
        insert: (values: Record<string, unknown>) => Promise<{ error: { message?: string } | null }>;
      };
    };
    const { error } = await client.from("visitor_feedback").insert({
      visitor_type: data.visitorType,
      responses: { ...data.responses, suggestion: data.suggestion },
      source_page: data.page,
    });
    if (error) {
      console.error("visitor feedback insert failed", error.message);
      return { ok: false, message: "Votre avis n’a pas pu être enregistré. Réessayez dans un instant." };
    }
    return { ok: true };
  });
