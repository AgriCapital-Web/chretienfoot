import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { contactInputSchema, submitContact } from "@/lib/contact.functions";

const initialForm = { name: "", email: "", organisation: "", subject: "Je souhaite échanger avec CHRÉTIEN FOOT", message: "", trap: "" };

export function ContactForm({ initialSubject }: { initialSubject?: string | undefined }) {
  const [form, setForm] = useState({ ...initialForm, subject: initialSubject ?? initialForm.subject });
  const [sent, setSent] = useState(false);
  const submit = useServerFn(submitContact);
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: (result) => {
      if (!result.ok) { toast.error(result.message); return; }
      setSent(true);
      setForm(initialForm);
    },
    onError: () => toast.error("Le message n’a pas pu être envoyé. Vérifiez les champs et réessayez."),
  });
  function update(field: keyof typeof initialForm, value: string) { setForm((current) => ({ ...current, [field]: value })); }
  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = contactInputSchema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Vérifiez les champs"); return; }
    mutation.mutate({ data: parsed.data });
  }
  if (sent) return <div className="flex min-h-[32rem] flex-col items-center justify-center border border-border bg-card p-8 text-center"><CheckCircle2 className="size-12 text-primary" /><h2 className="mt-6 font-display text-4xl font-bold uppercase">Message bien reçu.</h2><p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">Merci pour votre prise de contact. Votre message est maintenant entre les mains de l’équipe CHRÉTIEN FOOT.</p><button onClick={() => setSent(false)} className="mt-7 text-xs font-bold uppercase tracking-widest text-primary">Écrire un autre message</button></div>;
  const field = "mt-2 w-full border border-input bg-background px-4 py-3 text-sm outline-hidden transition-colors placeholder:text-muted-foreground/60 focus:border-primary";
  return <form onSubmit={onSubmit} className="border border-border bg-card p-6 md:p-8">
    <div className="grid gap-5 sm:grid-cols-2">
      <label className="text-xs font-bold uppercase tracking-wider">Nom complet *<input required value={form.name} onChange={(e) => update("name", e.target.value)} className={field} placeholder="Votre nom" autoComplete="name" /></label>
      <label className="text-xs font-bold uppercase tracking-wider">Adresse e-mail *<input required type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className={field} placeholder="vous@exemple.com" autoComplete="email" /></label>
    </div>
    <label className="mt-5 block text-xs font-bold uppercase tracking-wider">Église, entreprise ou organisation<input value={form.organisation} onChange={(e) => update("organisation", e.target.value)} className={field} placeholder="Facultatif" autoComplete="organization" /></label>
    <label className="mt-5 block text-xs font-bold uppercase tracking-wider">Sujet *<select value={form.subject} onChange={(e) => update("subject", e.target.value)} className={field}>{[initialSubject, "Je souhaite rejoindre les activités", "Proposer une participation d’église", "Devenir bénévole", "Proposer un partenariat", "Je souhaite échanger avec CHRÉTIEN FOOT"].filter((value, index, all): value is string => Boolean(value) && all.indexOf(value) === index).map((subject) => <option key={subject}>{subject}</option>)}</select></label>
    <label className="mt-5 block text-xs font-bold uppercase tracking-wider">Votre message *<textarea required value={form.message} onChange={(e) => update("message", e.target.value)} className={`${field} min-h-40 resize-y`} placeholder="Parlez-nous de votre demande, de votre équipe ou de votre proposition…" /></label>
    <label className="absolute -left-[10000px] top-auto size-px overflow-hidden" aria-hidden="true">Ne pas remplir<input tabIndex={-1} autoComplete="off" value={form.trap} onChange={(e) => update("trap", e.target.value)} /></label>
    <button disabled={mutation.isPending} className="mt-7 inline-flex w-full items-center justify-center gap-3 bg-primary px-6 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground disabled:opacity-60">{mutation.isPending ? "Envoi en cours…" : "Envoyer le message"}<ArrowUpRight className="size-4" /></button>
    <p className="mt-4 text-[0.68rem] leading-5 text-muted-foreground">Vos informations servent uniquement à répondre à votre demande.</p>
  </form>;
}
