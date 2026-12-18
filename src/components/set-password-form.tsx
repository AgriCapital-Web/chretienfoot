import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export function SetPasswordForm({ mode }: { mode: "invite" | "recovery" }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [pending, setPending] = useState(false);
  useEffect(() => {
    const expectedType = mode === "invite" ? "invite" : "recovery";
    const hash = window.location.hash;
    const validType = hash.includes(`type=${expectedType}`) || (mode === "invite" && hash.includes("type=recovery"));
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && validType && (event === "SIGNED_IN" || event === "PASSWORD_RECOVERY" || event === "INITIAL_SESSION")) setStatus("ready");
    });
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session && validType) setStatus("ready");
      else if (!validType) setStatus("invalid");
    });
    return () => listener.subscription.unsubscribe();
  }, [mode]);
  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 10 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) { toast.error("Utilisez au moins 10 caractères, avec des lettres et des chiffres."); return; }
    if (password !== confirmation) { toast.error("Les deux mots de passe ne correspondent pas."); return; }
    setPending(true);
    const { error } = await supabase.auth.updateUser({ password });
    setPending(false);
    if (error) { toast.error("Le mot de passe n’a pas pu être enregistré. Demandez un nouveau lien."); return; }
    toast.success("Mot de passe enregistré. Bienvenue !");
    await navigate({ to: "/admin" });
  }
  if (status === "checking") return <p className="text-sm text-muted-foreground">Vérification du lien sécurisé…</p>;
  if (status === "invalid") return <div className="border border-border bg-card p-6"><p className="text-sm leading-7 text-muted-foreground">Ce lien est incomplet, expiré ou a déjà été utilisé. Demandez un nouveau lien pour continuer.</p></div>;
  const field = "mt-2 w-full border border-input bg-card px-4 py-3 text-sm outline-hidden focus:border-primary";
  return <form onSubmit={onSubmit}><label className="block text-xs font-bold uppercase tracking-wider">Nouveau mot de passe<input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} autoComplete="new-password" /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Confirmer le mot de passe<input type="password" required value={confirmation} onChange={(e) => setConfirmation(e.target.value)} className={field} autoComplete="new-password" /></label><p className="mt-4 text-xs leading-6 text-muted-foreground">Au moins 10 caractères, avec des lettres et des chiffres. Votre mot de passe n’est jamais affiché ni enregistré dans le chat.</p><button disabled={pending} className="mt-7 w-full bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground disabled:opacity-60">{pending ? "Enregistrement…" : "Enregistrer et entrer"}</button></form>;
}
