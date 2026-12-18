import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, HeartHandshake, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { submitVisitorFeedback } from "@/lib/visitor-feedback.functions";

type Answers = Record<string, string | string[]>;
type Question = { key: string; title: string; options: string[]; multiple?: boolean };

const commonQuestions: Question[] = [
  {
    key: "awareness",
    title: "Connaissez-vous déjà CHRÉTIEN FOOT ?",
    options: ["Oui, je connais bien l’initiative", "J’en ai déjà entendu parler", "Je la découvre aujourd’hui"],
  },
  {
    key: "relationship",
    title: "Quel est votre lien avec CHRÉTIEN FOOT ?",
    options: ["Je participe aux activités", "Je suis bénévole ou membre de l’équipe", "Je représente une église ou un partenaire", "Je découvre simplement l’initiative"],
  },
];

function questionsFor(relationship?: string): Question[] {
  const common = commonQuestions;
  if (relationship === "Je participe aux activités" || relationship === "Je suis bénévole ou membre de l’équipe") {
    return [
      ...common,
      { key: "activities", title: "Quelles activités vous intéressent le plus ?", options: ["Tournois et rencontres de football", "Prière et évangélisation", "Détection et accompagnement des talents", "Formation de la jeunesse", "Actions communautaires", "CHRÉTIEN FOOT TOUR / Yakro 2027"], multiple: true },
      { key: "experience", title: "Comment appréciez-vous les activités et l’organisation ?", options: ["Très satisfaisantes", "Satisfaisantes", "À améliorer", "Je n’ai pas encore assez de recul"] },
      { key: "improvements", title: "Qu’aimeriez-vous voir évoluer en priorité ?", options: ["Une meilleure information sur les activités", "Plus de rencontres et de tournois", "Un accompagnement sportif plus régulier", "Davantage de temps de partage biblique", "Plus d’activités dans les quartiers et les églises"], multiple: true },
    ];
  }
  return [
    ...common,
    { key: "discovery", title: "Comment avez-vous découvert CHRÉTIEN FOOT ?", options: ["Par un proche ou un membre", "Par une église", "Sur les réseaux sociaux", "Par le site internet", "Lors d’une activité ou d’un événement", "Autrement / je ne m’en souviens plus"] },
    { key: "interests", title: "Quels contenus ou activités aimeriez-vous découvrir ?", options: ["Les reportages et actualités", "Les tournois et événements", "Les actions d’évangélisation", "Les témoignages de jeunes", "Les formations et l’accompagnement", "Les possibilités de partenariat"], multiple: true },
    { key: "clarity", title: "La mission de CHRÉTIEN FOOT vous paraît-elle claire ?", options: ["Oui, tout à fait", "En partie", "Pas encore"] },
  ];
}

export function VisitorFeedback() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [suggestion, setSuggestion] = useState("");
  const [sending, setSending] = useState(false);
  const [complete, setComplete] = useState(false);
  const [error, setError] = useState("");
  const [trap, setTrap] = useState("");
  const questions = useMemo(
    () => questionsFor(typeof answers.relationship === "string" ? answers.relationship : undefined),
    [answers.relationship],
  );
  const lastStep = questions.length;
  const isSuggestion = step === lastStep;
  const current = questions[Math.min(step, questions.length - 1)];
  const selected = current ? answers[current.key] : undefined;
  const selectedMany = Array.isArray(selected) ? selected : [];
  const canContinue = isSuggestion || (current?.multiple ? selectedMany.length > 0 : Boolean(selected));
  const progress = Math.round(((step + 1) / (lastStep + 1)) * 100);

  const close = useCallback(() => {
    setOpen(false);
    try { sessionStorage.setItem("chretien-foot-visitor-feedback-v1", "closed"); } catch { /* Non-blocking. */ }
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("chretien-foot-visitor-feedback-v1")) return;
    } catch { /* Session storage may be unavailable. */ }
    const timer = window.setTimeout(() => {
      setOpen(true);
      try { sessionStorage.setItem("chretien-foot-visitor-feedback-v1", "shown"); } catch { /* Non-blocking. */ }
    }, 30_000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  const choose = (value: string) => {
    if (!current) return;
    if (current.key === "relationship") {
      setAnswers((previous) => {
        const next = { ...previous, relationship: value };
        ["activities", "experience", "improvements", "discovery", "interests", "clarity"].forEach((key) => delete next[key]);
        return next;
      });
      return;
    }
    if (current.multiple) {
      setAnswers((previous) => {
        const existing = Array.isArray(previous[current.key]) ? previous[current.key] as string[] : [];
        return { ...previous, [current.key]: existing.includes(value) ? existing.filter((item) => item !== value) : [...existing, value] };
      });
    } else {
      setAnswers((previous) => ({ ...previous, [current.key]: value }));
    }
  };

  const send = async () => {
    setSending(true);
    setError("");
    const relationship = typeof answers.relationship === "string" ? answers.relationship : "";
    const visitorType = relationship === "Je participe aux activités"
      ? "participant"
      : relationship === "Je suis bénévole ou membre de l’équipe"
        ? "volunteer"
        : relationship === "Je représente une église ou un partenaire"
          ? "church_partner"
          : "visitor";
    try {
      const result = await submitVisitorFeedback({
        data: {
          visitorType,
          responses: answers,
          suggestion: suggestion.trim(),
          page: window.location.pathname,
          trap,
        },
      });
      if (!result.ok) throw new Error(result.message);
      setComplete(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Votre avis n’a pas pu être envoyé. Réessayez.");
    } finally {
      setSending(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#071735]/75 p-0 backdrop-blur-md animate-[visitor-overlay-in_.35s_ease-out_both] sm:items-center sm:p-5"
      role="presentation"
      onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="visitor-feedback-title"
        className="relative max-h-[94dvh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-white/70 bg-white shadow-[0_28px_90px_rgba(0,0,0,.3)] animate-[visitor-dialog-in_.45s_cubic-bezier(.16,1,.3,1)_both] sm:rounded-3xl"
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-slate-100">
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: complete ? "100%" : progress + "%" }} />
        </div>
        <button type="button" onClick={close} aria-label="Fermer le questionnaire" className="absolute right-4 top-5 z-10 grid size-10 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200">
          <X className="size-5" />
        </button>
        <div className="p-5 pt-9 sm:p-9 sm:pt-11">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#10275a] text-white"><HeartHandshake className="size-6" /></span>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[.2em] text-primary">Votre avis compte</p>
              <p className="text-2xl font-black tracking-tight text-[#10275a]">CHRÉTIEN FOOT</p>
            </div>
          </div>

          {complete ? (
            <div className="py-10 text-center">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600"><CheckCircle2 className="size-9" /></span>
              <h2 id="visitor-feedback-title" className="mt-6 text-3xl font-black text-[#10275a]">Merci pour votre participation.</h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-600">Votre avis nous aidera à mieux répondre aux attentes des jeunes, des églises et de toutes les personnes qui accompagnent CHRÉTIEN FOOT.</p>
              <Button onClick={close} className="mt-7 h-12 bg-[#10275a] px-7 font-bold hover:bg-[#193b7e]">Terminer</Button>
            </div>
          ) : (
            <div key={step + "-" + String(answers.relationship ?? "start")} className="mt-5 animate-[visitor-question-in_.3s_ease-out_both]">
              <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                <span>QUESTION {step + 1} / {lastStep + 1}</span><span>{progress}%</span>
              </div>
              {!isSuggestion && current ? (
                <>
                  <h2 id="visitor-feedback-title" className="mt-3 max-w-xl text-2xl font-black leading-tight text-[#10275a] sm:text-3xl">{current.title}</h2>
                  <div className={"mt-5 grid gap-2.5 " + (current.multiple ? "sm:grid-cols-2" : "")}>
                    {current.options.map((option) => {
                      const active = current.multiple ? selectedMany.includes(option) : selected === option;
                      return (
                        <button key={option} type="button" onClick={() => choose(option)} aria-pressed={active} className={"flex min-h-[54px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-semibold transition hover:border-primary/60 hover:shadow-sm " + (active ? "border-primary bg-primary/10 text-[#10275a]" : "border-slate-200 bg-white text-slate-700")}>
                          <span>{option}</span>
                          <span className={"grid size-6 shrink-0 place-items-center rounded-full border " + (active ? "border-primary bg-primary text-primary-foreground" : "border-slate-300 text-transparent")}>
                            {current.multiple ? <CheckCircle2 className="size-4" /> : <span className="size-2 rounded-full bg-current" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {current.multiple && <p className="mt-2 text-xs text-slate-400">Plusieurs réponses possibles.</p>}
                </>
              ) : (
                <>
                  <h2 id="visitor-feedback-title" className="mt-3 max-w-xl text-2xl font-black leading-tight text-[#10275a] sm:text-3xl">Une idée ou une suggestion à partager ?</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">Votre commentaire est facultatif. Ne renseignez aucune donnée personnelle.</p>
                  <textarea value={suggestion} onChange={(event) => setSuggestion(event.target.value)} maxLength={1200} rows={4} placeholder="Votre suggestion pour CHRÉTIEN FOOT…" className="mt-5 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-800 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15" />
                  <label className="sr-only">Ne pas remplir ce champ</label>
                  <input tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} className="hidden" aria-hidden="true" />
                </>
              )}
              {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
              <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => step === 0 ? close() : setStep((value) => value - 1)} className="inline-flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-100">
                  {step === 0 ? "Plus tard" : <><ArrowLeft className="size-4" /> Retour</>}
                </button>
                {isSuggestion ? (
                  <Button onClick={() => void send()} disabled={sending} className="h-12 bg-primary px-6 font-bold text-primary-foreground hover:bg-primary/90">{sending ? "Envoi…" : "Envoyer mon avis"} <ArrowRight className="ml-2 size-4" /></Button>
                ) : (
                  <Button onClick={() => setStep((value) => value + 1)} disabled={!canContinue} className="h-12 bg-[#10275a] px-6 font-bold hover:bg-[#193b7e]">Continuer <ArrowRight className="ml-2 size-4" /></Button>
                )}
              </div>
            </div>
          )}
          <p className="mt-5 text-center text-[11px] leading-5 text-slate-400">Questionnaire anonyme · Vos réponses servent à améliorer les activités de CHRÉTIEN FOOT.</p>
        </div>
      </section>
    </div>
  );
}
