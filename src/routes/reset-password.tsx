import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthShell } from "@/components/auth-shell";
import { SetPasswordForm } from "@/components/set-password-form";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Nouveau mot de passe — CHRÉTIEN FOOT" }, { name: "description", content: "Réinitialisation sécurisée du compte administrateur CHRÉTIEN FOOT." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Nouveau mot de passe CHRÉTIEN FOOT" }, { property: "og:description", content: "Réinitialisation sécurisée du compte." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ResetPasswordPage,
});
function ResetPasswordPage() {
  return <AuthShell eyebrow="Lien de récupération" title="Un nouveau départ." description="Saisissez un nouveau mot de passe pour sécuriser à nouveau votre compte."><SetPasswordForm mode="recovery" /><Link to="/admin/connexion" className="mt-6 inline-flex text-xs text-muted-foreground hover:text-primary">Retour à la connexion</Link></AuthShell>;
}
