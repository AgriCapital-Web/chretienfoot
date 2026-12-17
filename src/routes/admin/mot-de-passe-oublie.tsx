import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AuthShell } from "@/components/auth-shell";
import { requestAdminPasswordReset } from "@/lib/auth.functions";

export const Route = createFileRoute("/admin/mot-de-passe-oublie")({
  head: () => ({ meta: [{ title: "Récupération du compte — CHRÉTIEN FOOT" }, { name: "description", content: "Demande sécurisée de récupération du compte administrateur." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Récupération CHRÉTIEN FOOT" }, { property: "og:description", content: "Récupération du compte administrateur." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ForgotPage,
});
function ForgotPage() {
  const [username, setUsername] = useState("chrétienfoot");
  const request = useServerFn(requestAdminPasswordReset);
  const mutation = useMutation({ mutationFn: request });
  function submit(event: FormEvent) { event.preventDefault(); mutation.mutate({ data: { username } }); }
  return <AuthShell eyebrow="Récupération" title="Retrouvez l’accès." description="Un lien sera envoyé à l’adresse privée associée au compte. Votre adresse e-mail n’apparaît pas sur cette page.">{mutation.isSuccess ? <p className="border border-border bg-card p-6 text-sm leading-7 text-muted-foreground">Si le compte est reconnu, un lien de récupération vient d’être demandé. Consultez l’adresse privée enregistrée.</p> : <form onSubmit={submit}><label className="block text-xs font-bold uppercase tracking-wider">Nom d’utilisateur<input required value={username} onChange={(e) => setUsername(e.target.value)} className="mt-2 w-full border border-input bg-card px-4 py-3 text-sm outline-hidden focus:border-primary" autoComplete="username" /></label><button disabled={mutation.isPending} className="mt-7 w-full bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground">Recevoir le lien</button></form>}<Link to="/admin/connexion" className="mt-6 inline-flex text-xs text-muted-foreground hover:text-primary">Retour à la connexion</Link></AuthShell>;
}
