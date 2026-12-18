import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { setupAdminAccount } from "@/lib/auth.functions";

export function SetPasswordForm({ mode }: { mode: "invite" | "recovery" }) {
  const navigate=useNavigate();
  const setup=useServerFn(setupAdminAccount);
  const [token,setToken]=useState("");const [password,setPassword]=useState("");const [confirmation,setConfirmation]=useState("");
  const mutation=useMutation({mutationFn:setup,onSuccess:async(result)=>{
    if(!result.ok){toast.error(result.message);return;}
    setToken("");setPassword("");toast.success("Mot de passe enregistré. Bienvenue !");await navigate({to:"/admin"});
  },onError:()=>toast.error("Le compte n’a pas pu être configuré. Vérifiez votre code privé.")});
  function submit(event:FormEvent){event.preventDefault();if(password!==confirmation){toast.error("Les deux mots de passe ne correspondent pas.");return;}mutation.mutate({data:{token,password}});}
  const field="mt-2 w-full border border-input bg-card px-4 py-3 text-sm outline-hidden focus:border-primary";
  return <form onSubmit={submit}><p className="mb-6 text-sm leading-7 text-muted-foreground">{mode==="recovery" ? "Remplacez d’abord ADMIN_SETUP_TOKEN dans les paramètres privés du projet, puis utilisez le nouveau code ici." : "Utilisez le code privé généré dans les paramètres du projet. Il ne peut être utilisé qu’une seule fois."}</p><label className="block text-xs font-bold uppercase tracking-wider">Code privé d’activation<input type="password" required minLength={32} value={token} onChange={(e)=>setToken(e.target.value)} autoComplete="off" className={field}/></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Nouveau mot de passe<input type="password" required minLength={10} value={password} onChange={(e)=>setPassword(e.target.value)} autoComplete="new-password" className={field}/></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Confirmer le mot de passe<input type="password" required value={confirmation} onChange={(e)=>setConfirmation(e.target.value)} autoComplete="new-password" className={field}/></label><p className="mt-4 text-xs leading-6 text-muted-foreground">Au moins 10 caractères, avec des lettres et des chiffres. Ne partagez ni le code ni le mot de passe dans le chat.</p><button disabled={mutation.isPending} className="mt-7 w-full bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground disabled:opacity-60">{mutation.isPending?"Enregistrement…":"Enregistrer et entrer"}</button></form>;
}
