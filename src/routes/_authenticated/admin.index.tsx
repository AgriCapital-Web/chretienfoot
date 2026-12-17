import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { Edit3, Eye, FileText, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { adminArticlesQuery } from "@/lib/queries";
import { deleteArticle } from "@/lib/articles.functions";
import { formatArticleDate } from "@/lib/articles";
import { RouteError, RouteNotFound } from "@/components/route-state";
import { SiteImage } from "@/components/site-image";

export const Route = createFileRoute("/_authenticated/admin/")({
  validateSearch: z.object({ q: z.string().optional(), statut: z.string().optional() }),
  loaderDeps: ({ search }) => ({ q: search.q, statut: search.statut }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminArticlesQuery),
  head: () => ({ meta: [{ title: "Gestion des actualités — CHRÉTIEN FOOT" }, { name: "description", content: "Créer et gérer les reportages CHRÉTIEN FOOT." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Gestion des actualités CHRÉTIEN FOOT" }, { property: "og:description", content: "Espace de publication." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AdminHome,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function AdminHome() {
  const { data: articles } = useSuspenseQuery(adminArticlesQuery);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const remove = useServerFn(deleteArticle);
  const filtered = articles.filter((article) => (!search.statut || article.status === search.statut) && (!(search.q) || `${article.title} ${article.category}`.toLocaleLowerCase("fr").includes(search.q.toLocaleLowerCase("fr"))));
  async function onDelete(id: string) {
    try {
      await remove({ data: { id } });
      await queryClient.invalidateQueries({ queryKey: ["articles"] });
      toast.success("Reportage supprimé");
    } catch { toast.error("Le reportage n’a pas pu être supprimé"); }
  }
  return <main className="p-5 md:p-10">
    <header className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end"><div><p className="eyebrow">Studio éditorial</p><h1 className="display-title mt-4 text-6xl">Actualités.</h1><p className="mt-3 text-sm text-muted-foreground">Créez, illustrez et publiez sans toucher au code.</p></div><Link to="/admin/edition" className="inline-flex items-center justify-center gap-2 bg-primary px-5 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground"><Plus className="size-4" />Nouveau reportage</Link></header>
    <div className="mt-9 grid gap-4 sm:grid-cols-3">{[{ label: "Tous les contenus", value: articles.length }, { label: "Publiés", value: articles.filter((a) => a.status === "published").length }, { label: "Brouillons", value: articles.filter((a) => a.status === "draft").length }].map((stat) => <div key={stat.label} className="border border-border bg-card p-5"><p className="font-display text-5xl font-bold text-primary">{stat.value}</p><p className="mt-2 text-xs uppercase tracking-widest text-muted-foreground">{stat.label}</p></div>)}</div>
    <div className="mt-8 flex flex-col gap-3 sm:flex-row"><label className="relative grow"><span className="sr-only">Rechercher</span><Search className="absolute left-4 top-3.5 size-4 text-muted-foreground" /><input value={search.q ?? ""} onChange={(e) => navigate({ to: ".", search: (prev) => ({ ...prev, q: e.target.value || undefined }) })} placeholder="Rechercher un titre…" className="w-full border border-input bg-card py-3 pl-11 pr-4 text-sm outline-hidden focus:border-primary" /></label><select aria-label="Filtrer par statut" value={search.statut ?? ""} onChange={(e) => navigate({ to: ".", search: (prev) => ({ ...prev, statut: e.target.value || undefined }) })} className="border border-input bg-card px-4 py-3 text-sm outline-hidden"><option value="">Tous les statuts</option><option value="published">Publiés</option><option value="draft">Brouillons</option></select></div>
    {filtered.length === 0 ? <div className="mt-8 border border-border bg-card p-12 text-center"><FileText className="mx-auto size-8 text-primary" /><h2 className="mt-5 font-display text-3xl font-bold uppercase">Aucun contenu ici.</h2><p className="mt-2 text-sm text-muted-foreground">Modifiez les filtres ou créez un nouveau reportage.</p></div> : <div className="mt-8 space-y-3">{filtered.map((article) => <article key={article.id} className="grid gap-4 border border-border bg-card p-4 sm:grid-cols-[7rem_minmax(0,1fr)] lg:grid-cols-[7rem_minmax(0,1fr)_auto] lg:items-center"><SiteImage src={article.coverImage} alt="" width={160} height={110} className="aspect-[16/10] size-full object-cover sm:aspect-[4/3]" /><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className={`px-2 py-1 text-[0.6rem] font-bold uppercase tracking-wider ${article.status === "published" ? "bg-gold-soft text-primary" : "bg-muted text-muted-foreground"}`}>{article.status === "published" ? "Publié" : "Brouillon"}</span>{article.isFeatured && <span className="text-[0.6rem] font-bold uppercase tracking-wider text-primary">À la une</span>}<span className="text-[0.65rem] text-muted-foreground">{article.category}</span></div><h2 className="mt-2 truncate font-display text-2xl font-bold uppercase">{article.title}</h2><p className="mt-1 text-xs text-muted-foreground">{formatArticleDate(article.publishedAt, true)}</p></div><div className="flex items-center gap-2 sm:col-start-2 lg:col-start-auto">{article.status === "published" && <Link to="/actualites/$slug" params={{ slug: article.slug }} aria-label={`Voir ${article.title}`} className="inline-flex size-10 items-center justify-center border border-input hover:border-primary"><Eye className="size-4" /></Link>}<Link to="/admin/edition" search={{ id: article.id }} aria-label={`Modifier ${article.title}`} className="inline-flex size-10 items-center justify-center border border-input hover:border-primary"><Edit3 className="size-4" /></Link><AlertDialog><AlertDialogTrigger asChild><button aria-label={`Supprimer ${article.title}`} className="inline-flex size-10 items-center justify-center border border-input text-destructive hover:border-destructive"><Trash2 className="size-4" /></button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Supprimer ce reportage ?</AlertDialogTitle><AlertDialogDescription>« {article.title} » et sa galerie seront définitivement retirés. Cette action est irréversible.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Annuler</AlertDialogCancel><AlertDialogAction onClick={() => onDelete(article.id)}>Supprimer</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog></div></article>)}</div>}
  </main>;
}
