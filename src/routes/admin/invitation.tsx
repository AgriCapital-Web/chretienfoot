import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth-shell";
import { requestAdminInvitation } from "@/lib/auth.functions";

export const Route = createFileRoute("/admin/invitation")({
  head: () => ({ meta: [{ title: "Invitation administrateur — CHRÉTIEN FOOT" }, { name: "description", content: "Activation sécurisée du compte administrateur CHRÉTIEN FOOT." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Activation CHRÉTIEN FOOT" }, { property: "og:description", content: "Invitation du compte administrateur." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: InvitationPage,
});

function InvitationPage() {
  const request = useServerFn(requestAdminInvitation);
  const mutation = useMutation({ mutationFn: request });
  return <AuthShell eyebrow="Première utilisation" title="Activez le compte." description="Le lien sera envoyé à l’adresse privée enregistrée pour le compte chrétienfoot. Vous choisirez ensuite votre mot de passe dans la page sécurisée.">{mutation.isSuccess && mutation.data.ok ? <div className="border border-border bg-card p-6"><MailCheck className="size-8 text-primary" /><p className="mt-4 text-sm leading-7 text-muted-foreground">L’invitation a été demandée. Consultez l’adresse privée enregistrée, puis ouvrez le lien pour choisir votre mot de passe.</p></div> : <><button onClick={() => mutation.mutate({ data: { username: "chrétienfoot" } })} disabled={mutation.isPending} className="w-full bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground disabled:opacity-60">{mutation.isPending ? "Envoi en cours…" : "Recevoir mon invitation"}</button>{mutation.data && !mutation.data.ok && <p className="mt-4 text-sm leading-6 text-muted-foreground">{mutation.data.message}</p>}{mutation.isError && <p className="mt-4 text-sm text-destructive">La demande n’a pas abouti. Réessayez.</p>}</>}<Link to="/admin/connexion" className="mt-6 inline-flex text-xs text-muted-foreground hover:text-primary">Retour à la connexion</Link></AuthShell>;
}
