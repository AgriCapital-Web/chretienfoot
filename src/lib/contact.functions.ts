import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { notifyOwner } from "@lovable.dev/email-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const contactInputSchema = z.object({
  name: z.string().trim().min(2, "Indiquez votre nom").max(100),
  email: z.string().trim().email("Indiquez une adresse e-mail valide").max(255),
  organisation: z.string().trim().max(140),
  subject: z.string().trim().min(2).max(140),
  message: z.string().trim().min(20, "Votre message doit contenir au moins 20 caractères").max(2000),
  trap: z.string().max(100),
});

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((value) => contactInputSchema.parse(value))
  .handler(async ({ data }) => {
    if (data.trap) return { ok: true };
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_submissions").insert({
      id,
      name: data.name,
      email: data.email,
      organisation: data.organisation,
      subject: data.subject,
      message: data.message,
    });
    if (error) return { ok: false, message: "Votre message n’a pas pu être enregistré. Réessayez ou contactez-nous par téléphone." };
    const result = await notifyOwner({
      subject: "Nouveau message — CHRÉTIEN FOOT",
      text: `Nom : ${data.name}\nE-mail : ${data.email}\nOrganisation : ${data.organisation || "Non renseignée"}\nSujet : ${data.subject}\n\n${data.message}`,
      replyTo: data.email,
    }, { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` });
    console.log("owner notification", JSON.stringify({ sent: result.sent, reason: result.sent ? undefined : result.reason }));
    return { ok: true };
  });

export const getContactMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (isAdmin !== true) throw new Error("Accès réservé à l’administrateur");
    const { data, error } = await context.supabase.from("contact_submissions").select("*").order("created_at", { ascending: false }).order("id").limit(200);
    if (error) throw new Error("Les messages ne peuvent pas être chargés");
    return data;
  });

export const updateContactStatus = createServerFn({ method: "POST" })
  .inputValidator((value) => z.object({ id: z.string().uuid(), status: z.enum(["new", "read", "archived"]) }).parse(value))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (isAdmin !== true) throw new Error("Accès réservé à l’administrateur");
    const { error } = await context.supabase.from("contact_submissions").update({ status: data.status }).eq("id", data.id);
    if (error) throw new Error("Le statut n’a pas pu être modifié");
    return { ok: true };
  });
