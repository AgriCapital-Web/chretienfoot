import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const usernameSchema = z.string().trim().min(3).max(40).transform((value) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(),
);
const passwordSchema = z.string().min(1).max(256);

function requestOrigin() {
  return new URL(getRequest().url).origin;
}

export const requestAdminInvitation = createServerFn({ method: "POST" })
  .inputValidator((value) => z.object({ username: usernameSchema }).parse(value))
  .handler(async ({ data }) => {
    if (data.username !== "chretienfoot") return { ok: true };
    const { createPublicClient } = await import("./articles.server");
    const client = createPublicClient();
    const { data: invitation } = await client
      .from("admin_invitations").select("email, used_at").eq("username", data.username).maybeSingle();
    if (!invitation || invitation.used_at) return { ok: true };
    const { error } = await client.auth.resetPasswordForEmail(invitation.email, {
      redirectTo: `${requestOrigin()}/reset-password`,
    });
    return error
      ? { ok: false, message: "Le lien de configuration n’a pas pu être envoyé. Réessayez." }
      : { ok: true };
  });

export const signInAdmin = createServerFn({ method: "POST" })
  .inputValidator((value) => z.object({ username: usernameSchema, password: passwordSchema }).parse(value))
  .handler(async ({ data }) => {
    if (data.username !== "chretienfoot") return { ok: false as const, message: "Nom d’utilisateur ou mot de passe incorrect." };
    const { createPublicClient } = await import("./articles.server");
    const client = createPublicClient();
    const { data: invitation } = await client
      .from("admin_invitations").select("email").eq("username", data.username).maybeSingle();
    if (!invitation) return { ok: false as const, message: "Nom d’utilisateur ou mot de passe incorrect." };
    const { data: authData, error } = await client.auth.signInWithPassword({
      email: invitation.email,
      password: data.password,
    });
    if (error || !authData.session || !authData.user) {
      return { ok: false as const, message: "Nom d’utilisateur ou mot de passe incorrect." };
    }
    const { data: role } = await client.from("user_roles")
      .select("id").eq("user_id", authData.user.id).eq("role", "admin").maybeSingle();
    if (!role) {
      await client.auth.signOut();
      return { ok: false as const, message: "Ce compte n’a pas accès à l’administration." };
    }
    return { ok: true as const, session: authData.session };
  });

export const requestAdminPasswordReset = createServerFn({ method: "POST" })
  .inputValidator((value) => z.object({ username: usernameSchema }).parse(value))
  .handler(async ({ data }) => {
    if (data.username === "chretienfoot") {
      const { createPublicClient } = await import("./articles.server");
      const client = createPublicClient();
      const { data: invitation } = await client.from("admin_invitations")
        .select("email").eq("username", data.username).maybeSingle();
      if (invitation) {
        await client.auth.resetPasswordForEmail(invitation.email, {
          redirectTo: `${requestOrigin()}/reset-password`,
        });
      }
    }
    return { ok: true };
  });

export const getAdminSession = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (data !== true) throw new Error("Accès réservé à l’administrateur");
    return { userId: context.userId };
  });
