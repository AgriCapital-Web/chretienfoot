import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/auth-shell";
import { SetPasswordForm } from "@/components/set-password-form";

export const Route = createFileRoute("/admin/installation")({
  head: () => ({ meta: [{ title: "Choix du mot de passe — CHRÉTIEN FOOT" }, { name: "description", content: "Finalisation sécurisée du compte administrateur CHRÉTIEN FOOT." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Activation du compte CHRÉTIEN FOOT" }, { property: "og:description", content: "Choix sécurisé du mot de passe." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: InstallPage,
});
function InstallPage() {
  return <AuthShell eyebrow="Invitation sécurisée" title="Votre mot de passe." description="Choisissez le mot de passe du compte chrétienfoot. Il sera utilisé uniquement pour vos prochaines connexions."><SetPasswordForm mode="invite" /><Link to="/admin/connexion" className="mt-6 inline-flex text-xs text-muted-foreground hover:text-primary">Retour à la connexion</Link></AuthShell>;
}
