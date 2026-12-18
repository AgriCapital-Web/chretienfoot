import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { updateAdminPassword } from "@/lib/auth.functions";

export const Route = createFileRoute("/_authenticated/admin/compte")({
  head: () => ({ meta: [{ title: "Compte administrateur — CHRÉTIEN FOOT" }, { name: "description", content: "Sécurité du compte administrateur CHRÉTIEN FOOT." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Compte CHRÉTIEN FOOT" }, { property: "og:description", content: "Sécurité du compte administrateur." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AccountPage,
});
function AccountPage() {
  const updatePassword = useServerFn(updateAdminPassword);
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 10 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) { toast.error("Le nouveau mot de passe doit contenir 10 caractères, des lettres et des chiffres."); return; }
    if (password !== confirmation) { toast.error("Les deux mots de passe ne correspondent pas."); return; }
    setPending(true);
    try {
      const result = await updatePassword({ data: { current, password } });
      if (!result.ok) { toast.error(result.message); return; }
      setCurrent(""); setPassword(""); setConfirmation(""); toast.success("Mot de passe modifié");
    } catch { toast.error("Le mot de passe n’a pas pu être modifié."); }
    finally { setPending(false); }
  }
  const field = "mt-2 w-full border border-input bg-background px-4 py-3 text-sm outline-hidden focus:border-primary";
  return <main className="p-5 md:p-10"><p className="eyebrow">Sécurité</p><h1 className="display-title mt-4 text-6xl">Votre compte.</h1><div className="mt-10 max-w-xl border border-border bg-card p-7"><p className="text-xs uppercase tracking-widest text-muted-foreground">Nom d’utilisateur</p><p className="mt-2 font-display text-3xl font-bold">chrétienfoot</p><form onSubmit={submit} className="mt-8"><h2 className="font-display text-2xl font-bold uppercase">Changer le mot de passe</h2><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Mot de passe actuel<input required type="password" value={current} onChange={(e) => setCurrent(e.target.value)} className={field} autoComplete="current-password" /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Nouveau mot de passe<input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} autoComplete="new-password" /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Confirmation<input required type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} className={field} autoComplete="new-password" /></label><button disabled={pending} className="mt-7 bg-primary px-6 py-4 text-xs font-bold uppercase tracking-widest text-primary-foreground">Enregistrer le nouveau mot de passe</button></form></div></main>;
}
