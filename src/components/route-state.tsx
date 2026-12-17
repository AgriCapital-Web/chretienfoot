import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return <main className="flex min-h-screen items-center justify-center px-6 pt-20"><div className="max-w-md text-center"><p className="eyebrow">Interruption</p><h1 className="mt-5 font-display text-4xl font-bold uppercase">Le contenu n’a pas pu être chargé.</h1><p className="mt-4 text-sm leading-7 text-muted-foreground">Vérifiez votre connexion puis réessayez.</p><button onClick={() => { router.invalidate().then(() => reset()).catch(() => reset()); }} className="mt-7 bg-primary px-6 py-3 text-xs font-bold uppercase tracking-wider text-primary-foreground">Réessayer</button></div></main>;
}

export function RouteNotFound() {
  return <main className="flex min-h-screen items-center justify-center px-6 pt-20"><div className="text-center"><p className="eyebrow">Introuvable</p><h1 className="mt-5 font-display text-5xl font-bold uppercase">Ce reportage n’est pas disponible.</h1><Link to="/actualites" className="mt-7 inline-flex bg-primary px-6 py-3 text-xs font-bold uppercase tracking-wider text-primary-foreground">Tous les reportages</Link></div></main>;
}
