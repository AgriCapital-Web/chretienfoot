import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/auth-shell";

export const Route = createFileRoute("/admin/invitation")({
  head: () => ({ meta: [{ title: "Invitation administrateur — CHRÉTIEN FOOT" }, { name: "description", content: "Activation sécurisée du compte administrateur CHRÉTIEN FOOT." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Activation CHRÉTIEN FOOT" }, { property: "og:description", content: "Invitation du compte administrateur." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: InvitationPage,
});

function InvitationPage() {
  return <AuthShell eyebrow="Première utilisation" title="Activez le compte." description="Le compte unique chrétienfoot se configure avec votre code privé d’activation. Aucun mot de passe ne doit être partagé dans le chat."><Link to="/admin/installation" className="inline-flex w-full justify-center bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground">Choisir mon mot de passe</Link><Link to="/admin/connexion" className="mt-6 inline-flex text-xs text-muted-foreground hover:text-primary">Retour à la connexion</Link></AuthShell>;
}
