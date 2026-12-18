import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/auth-shell";

export const Route = createFileRoute("/admin/mot-de-passe-oublie")({
  head: () => ({ meta: [{ title: "Récupération du compte — CHRÉTIEN FOOT" }, { name: "description", content: "Demande sécurisée de récupération du compte administrateur." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Récupération CHRÉTIEN FOOT" }, { property: "og:description", content: "Récupération du compte administrateur." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ForgotPage,
});
function ForgotPage() {
  return <AuthShell eyebrow="Récupération" title="Retrouvez l’accès." description="Pour protéger le compte unique, la récupération nécessite un nouveau code privé. Remplacez ADMIN_SETUP_TOKEN dans les paramètres privés du projet, puis publiez la mise à jour avant de l’utiliser sur le site en ligne."><Link to="/reset-password" className="inline-flex w-full justify-center bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground">Utiliser mon nouveau code</Link><p className="mt-5 text-xs leading-6 text-muted-foreground">La récupération par e-mail n’est pas configurée. Aucun message n’est envoyé depuis cette page.</p><Link to="/admin/connexion" className="mt-6 inline-flex text-xs text-muted-foreground hover:text-primary">Retour à la connexion</Link></AuthShell>;
}
