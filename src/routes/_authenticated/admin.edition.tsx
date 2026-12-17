import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ArrowLeft, Eye, ImagePlus, LoaderCircle, Plus, Save, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { adminArticleQuery } from "@/lib/queries";
import { articleInputSchema, slugify, type Article, type ArticleInput } from "@/lib/articles";
import { saveArticle } from "@/lib/articles.functions";
import { uploadReportageImage } from "@/lib/image-upload";
import { RouteError, RouteNotFound } from "@/components/route-state";
import { SiteImage } from "@/components/site-image";

export const Route = createFileRoute("/_authenticated/admin/edition")({
  validateSearch: z.object({ id: z.string().uuid().optional() }),
  loaderDeps: ({ search }) => ({ id: search.id }),
  loader: async ({ context, deps }) => {
    if (!deps.id) return null;
    const article = await context.queryClient.ensureQueryData(adminArticleQuery(deps.id));
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData }) => ({ meta: [{ title: loaderData ? `Modifier ${loaderData.title} — CHRÉTIEN FOOT` : "Nouveau reportage — CHRÉTIEN FOOT" }, { name: "description", content: "Éditeur de reportage CHRÉTIEN FOOT." }, { name: "robots", content: "noindex, nofollow" }, { property: "og:title", content: "Éditeur CHRÉTIEN FOOT" }, { property: "og:description", content: "Création de reportage." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: EditorRoute,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

type GalleryDraft = { key: string; imageUrl: string | null; imagePath: string | null; preview: string; altText: string; caption: string };
type FormState = { title: string; slug: string; excerpt: string; body: string; category: string; location: string; authorName: string; coverImageUrl: string | null; coverImagePath: string | null; coverAlt: string; seoTitle: string; seoDescription: string; ogImageUrl: string; publishedAt: string; isFeatured: boolean; images: GalleryDraft[] };

function emptyForm(): FormState {
  return { title: "", slug: "", excerpt: "", body: "", category: "Vie du mouvement", location: "Yamoussoukro", authorName: "Équipe CHRÉTIEN FOOT", coverImageUrl: null, coverImagePath: null, coverAlt: "", seoTitle: "", seoDescription: "", ogImageUrl: "", publishedAt: "", isFeatured: false, images: [] };
}
function fromArticle(article: Article): FormState {
  return { title: article.title, slug: article.slug, excerpt: article.excerpt, body: article.body, category: article.category, location: article.location, authorName: article.authorName, coverImageUrl: article.coverImageUrl, coverImagePath: article.coverImagePath, coverAlt: article.coverAlt, seoTitle: article.seoTitle ?? "", seoDescription: article.seoDescription ?? "", ogImageUrl: article.ogImageUrl ?? "", publishedAt: article.publishedAt ? article.publishedAt.slice(0, 16) : "", isFeatured: article.isFeatured, images: article.images.map((image) => ({ key: image.id, imageUrl: image.imagePath ? null : image.imageUrl, imagePath: image.imagePath, preview: image.imageUrl, altText: image.altText, caption: image.caption })) };
}
function EditorRoute() {
  const { id } = Route.useSearch();
  return id ? <ExistingEditor id={id} /> : <ArticleEditor />;
}
function ExistingEditor({ id }: { id: string }) {
  const { data } = useSuspenseQuery(adminArticleQuery(id));
  if (!data) throw notFound();
  return <ArticleEditor article={data} />;
}

function ArticleEditor({ article }: { article?: Article }) {
  const [form, setForm] = useState<FormState>(() => article ? fromArticle(article) : emptyForm());
  const [coverPreview, setCoverPreview] = useState(article?.coverImage ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(article));
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(false);
  const save = useServerFn(saveArticle);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [pending, setPending] = useState(false);
  function update<K extends keyof FormState>(key: K, value: FormState[K]) { setForm((current) => ({ ...current, [key]: value })); }
  function updateTitle(title: string) { setForm((current) => ({ ...current, title, slug: slugTouched ? current.slug : slugify(title) })); }
  async function uploadCover(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try { const uploaded = await uploadReportageImage(file); setForm((current) => ({ ...current, coverImagePath: uploaded.path, coverImageUrl: null })); setCoverPreview(uploaded.preview); toast.success("Photo de couverture ajoutée"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "L’image n’a pas pu être ajoutée"); }
    finally { setUploading(false); }
  }
  async function uploadGallery(files: FileList | null) {
    if (!files) return;
    setUploading(true);
    try {
      for (const file of Array.from(files).slice(0, Math.max(0, 8 - form.images.length))) {
        const uploaded = await uploadReportageImage(file);
        setForm((current) => ({ ...current, images: [...current.images, { key: crypto.randomUUID(), imageUrl: null, imagePath: uploaded.path, preview: uploaded.preview, altText: current.title || "Photo du reportage", caption: "" }] }));
      }
    } catch (error) { toast.error(error instanceof Error ? error.message : "Une image n’a pas pu être ajoutée"); }
    finally { setUploading(false); }
  }
  function updateImage(key: string, field: "altText" | "caption", value: string) { setForm((current) => ({ ...current, images: current.images.map((image) => image.key === key ? { ...image, [field]: value } : image) })); }
  async function publish(status: "draft" | "published") {
    const input: ArticleInput = {
      ...(article ? { id: article.id } : {}),
      slug: form.slug || slugify(form.title), title: form.title, excerpt: form.excerpt, body: form.body,
      category: form.category, location: form.location, authorName: form.authorName,
      coverImageUrl: form.coverImageUrl, coverImagePath: form.coverImagePath, coverAlt: form.coverAlt,
      seoTitle: form.seoTitle.trim() || null, seoDescription: form.seoDescription.trim() || null, ogImageUrl: form.ogImageUrl.trim() || null,
      status, isFeatured: form.isFeatured,
      publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : status === "published" ? new Date().toISOString() : null,
      images: form.images.map((image) => ({ imageUrl: image.imageUrl, imagePath: image.imagePath, altText: image.altText, caption: image.caption })),
    };
    const parsed = articleInputSchema.safeParse(input);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Vérifiez le contenu"); return; }
    setPending(true);
    try {
      await save({ data: parsed.data });
      await queryClient.invalidateQueries({ queryKey: ["articles"] });
      toast.success(status === "published" ? "Reportage publié sur le site" : "Brouillon enregistré");
      await navigate({ to: "/admin" });
    } catch (error) { toast.error(error instanceof Error ? error.message : "L’enregistrement a échoué"); }
    finally { setPending(false); }
  }
  const field = "mt-2 w-full border border-input bg-background px-4 py-3 text-sm normal-case tracking-normal outline-hidden focus:border-primary";
  if (preview) return <main className="p-5 md:p-10"><button onClick={() => setPreview(false)} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary"><X className="size-4" />Fermer l’aperçu</button><article className="mx-auto mt-8 max-w-4xl border border-border bg-card"><div className="aspect-[16/9] bg-muted">{coverPreview && <img src={coverPreview} alt={form.coverAlt} className="size-full object-cover" />}</div><div className="p-6 md:p-12"><p className="eyebrow">{form.category}</p><h1 className="display-title mt-5 text-5xl md:text-7xl">{form.title || "Titre du reportage"}</h1><p className="mt-6 text-lg leading-8">{form.excerpt}</p><div className="mt-8 space-y-6">{form.body.split(/\n\s*\n/).map((paragraph, index) => <p key={index} className="text-sm leading-8 text-muted-foreground">{paragraph}</p>)}</div>{form.images.length > 0 && <div className="mt-10 grid gap-4 sm:grid-cols-2">{form.images.map((image) => <img key={image.key} src={image.preview} alt={image.altText} className="aspect-[4/3] size-full object-cover" />)}</div>}</div></article></main>;
  return <main className="p-5 md:p-10"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"><div><Link to="/admin" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground"><ArrowLeft className="size-4" />Actualités</Link><h1 className="display-title mt-4 text-5xl">{article ? "Modifier." : "Nouveau reportage."}</h1></div><button onClick={() => setPreview(true)} className="inline-flex items-center justify-center gap-2 border border-input px-5 py-3 text-xs font-bold uppercase tracking-wider"><Eye className="size-4" />Aperçu</button></div>
    <div className="mt-9 grid items-start gap-6 xl:grid-cols-[1.2fr_0.8fr]"><div className="space-y-6"><section className="border border-border bg-card p-6"><h2 className="font-display text-2xl font-bold uppercase">Le récit</h2><label className="mt-6 block text-xs font-bold uppercase tracking-wider">Titre *<input value={form.title} onChange={(e) => updateTitle(e.target.value)} className={field} placeholder="Le titre de votre reportage" /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Adresse de l’article<input value={form.slug} onChange={(e) => { setSlugTouched(true); update("slug", slugify(e.target.value)); }} className={field} placeholder="titre-du-reportage" /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Introduction *<textarea value={form.excerpt} onChange={(e) => update("excerpt", e.target.value)} className={`${field} min-h-24`} placeholder="Une courte accroche qui donne envie de lire…" /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Texte du reportage *<textarea value={form.body} onChange={(e) => update("body", e.target.value)} className={`${field} min-h-80 resize-y`} placeholder="Racontez les faits, les rencontres et les moments forts…" /></label><p className="mt-2 text-xs leading-5 text-muted-foreground">Écrivez normalement. Laissez une ligne vide entre deux paragraphes : le site les mettra en forme automatiquement.</p></section>
      <section className="border border-border bg-card p-6"><div className="flex items-center justify-between gap-4"><div><h2 className="font-display text-2xl font-bold uppercase">Galerie du reportage</h2><p className="mt-1 text-xs text-muted-foreground">Jusqu’à 8 photos, avec légende facultative.</p></div><label className="inline-flex cursor-pointer items-center gap-2 border border-input px-4 py-3 text-xs font-bold uppercase tracking-wider"><Plus className="size-4" />Ajouter<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => uploadGallery(e.target.files)} disabled={uploading || form.images.length >= 8} /></label></div><div className="mt-6 space-y-5">{form.images.map((image) => <div key={image.key} className="grid gap-4 border border-border p-4 sm:grid-cols-[8rem_minmax(0,1fr)_auto]"><SiteImage src={image.preview} alt={image.altText} className="aspect-[4/3] size-full object-cover" /><div><label className="block text-[0.65rem] font-bold uppercase tracking-wider">Description de la photo<input value={image.altText} onChange={(e) => updateImage(image.key, "altText", e.target.value)} className={field} /></label><label className="mt-3 block text-[0.65rem] font-bold uppercase tracking-wider">Légende<input value={image.caption} onChange={(e) => updateImage(image.key, "caption", e.target.value)} className={field} /></label></div><button aria-label="Retirer cette photo" onClick={() => update("images", form.images.filter((item) => item.key !== image.key))} className="self-start text-destructive"><Trash2 className="size-4" /></button></div>)}</div></section></div>
      <aside className="space-y-6"><section className="border border-border bg-card p-6"><h2 className="font-display text-2xl font-bold uppercase">Photo de couverture</h2><div className="mt-5 aspect-[16/10] overflow-hidden bg-muted">{coverPreview ? <img src={coverPreview} alt="Aperçu de la couverture" className="size-full object-cover" /> : <div className="flex size-full items-center justify-center"><ImagePlus className="size-8 text-muted-foreground" /></div>}</div><label className="mt-4 flex cursor-pointer items-center justify-center gap-2 border border-input px-4 py-3 text-xs font-bold uppercase tracking-wider">{uploading ? <LoaderCircle className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}{coverPreview ? "Remplacer la photo" : "Choisir une photo"}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => uploadCover(e.target.files?.[0])} disabled={uploading} /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Description de la photo *<input value={form.coverAlt} onChange={(e) => update("coverAlt", e.target.value)} className={field} placeholder="Ce que voit la photo" /></label><p className="mt-3 text-xs leading-5 text-muted-foreground">JPEG, PNG, WebP ou AVIF, 8 Mo maximum. L’image est optimisée automatiquement.</p></section>
      <section className="border border-border bg-card p-6"><h2 className="font-display text-2xl font-bold uppercase">Informations</h2><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Rubrique<select value={form.category} onChange={(e) => update("category", e.target.value)} className={field}>{["Vie du mouvement", "Événement", "Fraternité", "Jeunesse", "Action sociale", "Témoignage"].map((category) => <option key={category}>{category}</option>)}</select></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Lieu<input value={form.location} onChange={(e) => update("location", e.target.value)} className={field} /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Auteur<input value={form.authorName} onChange={(e) => update("authorName", e.target.value)} className={field} /></label><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Date de publication<input type="datetime-local" value={form.publishedAt} onChange={(e) => update("publishedAt", e.target.value)} className={field} /></label><label className="mt-5 flex items-start gap-3 text-xs font-bold uppercase tracking-wider"><input type="checkbox" checked={form.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} className="mt-1 size-4 accent-primary" />Mettre ce reportage à la une</label></section>
      <section className="border border-border bg-card p-6"><h2 className="font-display text-2xl font-bold uppercase">Référencement & partage</h2><p className="mt-2 text-xs leading-5 text-muted-foreground">Ces informations personnalisent l’affichage dans Google, Facebook, LinkedIn, X et WhatsApp. Laissez un champ vide pour utiliser le titre, l’introduction ou la couverture du reportage.</p><label className="mt-5 block text-xs font-bold uppercase tracking-wider">Titre SEO <span className="font-normal normal-case text-muted-foreground">(70 caractères max.)</span><input value={form.seoTitle} maxLength={70} onChange={(e) => update("seoTitle", e.target.value)} className={field} placeholder={form.title || "Titre affiché dans Google"} /></label><p className="mt-1 text-right text-[0.65rem] text-muted-foreground">{form.seoTitle.length}/70</p><label className="mt-4 block text-xs font-bold uppercase tracking-wider">Meta description <span className="font-normal normal-case text-muted-foreground">(160 caractères max.)</span><textarea value={form.seoDescription} maxLength={160} onChange={(e) => update("seoDescription", e.target.value)} className={`${field} min-h-20`} placeholder={form.excerpt || "Résumé destiné aux moteurs de recherche et aux aperçus de partage"} /></label><p className="mt-1 text-right text-[0.65rem] text-muted-foreground">{form.seoDescription.length}/160</p><label className="mt-4 block text-xs font-bold uppercase tracking-wider">Image Open Graph / Twitter / WhatsApp<input type="url" value={form.ogImageUrl} onChange={(e) => update("ogImageUrl", e.target.value)} className={field} placeholder="https://… (facultatif, sinon couverture)" /></label><p className="mt-2 text-xs leading-5 text-muted-foreground">Utilisez une image publique accessible sans connexion, idéalement 1200 × 630 px au format JPG ou PNG. La couverture sera utilisée automatiquement si ce champ reste vide.</p><div className="mt-5 border border-border bg-background p-4"><p className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground">Aperçu du partage</p><p className="mt-2 font-semibold">{form.seoTitle || form.title || "Titre de votre actualité"}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{form.seoDescription || form.excerpt || "Votre résumé apparaîtra ici."}</p><p className="mt-2 truncate text-[0.65rem] text-primary">chretienfoot.vercel.app/actualites/{form.slug || "adresse-du-reportage"}</p></div></section><section className="border border-border bg-card p-6"><h2 className="font-display text-2xl font-bold uppercase">Finaliser</h2><p className="mt-2 text-xs leading-5 text-muted-foreground">Un brouillon reste privé. Publier rend le reportage visible sur le site.</p><button onClick={() => publish("published")} disabled={pending || uploading} className="mt-5 w-full bg-primary px-5 py-4 text-xs font-extrabold uppercase tracking-widest text-primary-foreground disabled:opacity-50">{article?.status === "published" ? "Enregistrer et publier" : "Publier maintenant"}</button><button onClick={() => publish("draft")} disabled={pending || uploading} className="mt-3 inline-flex w-full items-center justify-center gap-2 border border-input px-5 py-4 text-xs font-bold uppercase tracking-widest disabled:opacity-50"><Save className="size-4" />Enregistrer le brouillon</button>{pending && <p className="mt-4 text-center text-xs text-muted-foreground">Enregistrement en cours…</p>}</section></aside></div>
  </main>;
}
