import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth-shell";
import { signInAdmin } from "@/lib/auth.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/connexion")({
  head: () => ({ meta: [{ title: "Connexion administrateur — CHRÉTIEN FOOT" }, { name: "description", content: "Accès sécurisé à la gestion des actualités CHRÉTIEN FOOT." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Administration CHRÉTIEN FOOT" }, { property: "og:description", content: "Espace sécurisé." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: LoginPage,
});

function LoginPage() {
  const [username, setUsername] = useState("chrétienfoot");
  const [password, setPassword] = useState("");
  const signIn = useServerFn(signInAdmin);
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: signIn,
    onSuccess: async (result) => {
      if (!result.ok) { toast.error(result.message); return; }
      const { error } = await supabase.auth.setSession({ access_token: result.session.access_token, refresh_token: result.session.refresh_token });
      if (error) { toast.error("La session n’a pas pu être ouverte."); return; }
      await navigate({ to: "/admin" });
    },
    onError: () => toast.error("La connexion est momentanément indisponible."),
  });
  function onSubmit(event: FormEvent) { event.preventDefault(); mutation.mutate({ data: { username, password } }); }
  const field = "mt-2 w-full border border-input bg-card px-4 py-3 text-sm outline-hidden focus:border-primary";
  return <AuthShell eyebrow="Espace réservé" title="Bonjour." description="Connectez-vous pour publier les reportages et consulter les messages reçus."><form onSubmit={onSubmit}><label className="block text-xs font-bold uppercase tracking-wider">Nom d’utilisateur<input required value={username} onChange={(e) => setUsername(e.target.value)} className={field} autoComplete="username" /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Mot de passe<input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} autoComplete="current-password" /></label><button disabled={mutation.isPending} className="mt-7 w-full bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground disabled:opacity-60">{mutation.isPending ? "Connexion…" : "Entrer dans l’espace"}</button></form><div className="mt-6 flex flex-col gap-3 text-xs text-muted-foreground"><Link to="/admin/mot-de-passe-oublie" className="hover:text-primary">Mot de passe oublié ?</Link><Link to="/admin/invitation" className="hover:text-primary">Première utilisation : recevoir l’invitation</Link></div></AuthShell>;
}
