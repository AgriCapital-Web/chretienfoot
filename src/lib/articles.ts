import { z } from "zod";

export type ArticleImage = {
  id: string;
  imageUrl: string;
  imagePath: string | null;
  altText: string;
  caption: string;
  sortOrder: number;
};

export type Article = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  location: string;
  authorName: string;
  coverImage: string;
  coverImageUrl: string | null;
  coverImagePath: string | null;
  coverAlt: string;
  seoTitle: string | null;
  seoDescription: string | null;
  ogImageUrl: string | null;
  status: "draft" | "published";
  isFeatured: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  images: ArticleImage[];
};

export const galleryInputSchema = z.object({
  imageUrl: z.string().max(2048).nullable(),
  imagePath: z.string().max(1024).nullable(),
  altText: z.string().trim().max(180),
  caption: z.string().trim().max(240),
}).refine((image) => image.imageUrl !== null || image.imagePath !== null, {
  message: "Une image est requise",
});

export const articleInputSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(3).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Utilisez uniquement des minuscules, chiffres et tirets"),
  title: z.string().trim().min(5).max(140),
  excerpt: z.string().trim().min(20).max(320),
  body: z.string().trim().min(80).max(30000),
  category: z.string().trim().min(2).max(60),
  location: z.string().trim().min(2).max(120),
  authorName: z.string().trim().min(2).max(100),
  coverImageUrl: z.string().max(2048).nullable(),
  coverImagePath: z.string().max(1024).nullable(),
  coverAlt: z.string().trim().min(5).max(180),
  seoTitle: z.string().trim().max(70).nullable(),
  seoDescription: z.string().trim().max(160).nullable(),
  ogImageUrl: z.string().trim().max(2048).nullable(),
  status: z.enum(["draft", "published"]),
  isFeatured: z.boolean(),
  publishedAt: z.string().datetime().nullable(),
  images: z.array(galleryInputSchema).max(8),
}).refine((article) => article.coverImageUrl !== null || article.coverImagePath !== null, {
  message: "Ajoutez une image de couverture",
  path: ["coverImagePath"],
}).refine((article) => article.status === "draft" || article.publishedAt !== null, {
  message: "Une date de publication est requise",
  path: ["publishedAt"],
});

export type ArticleInput = z.infer<typeof articleInputSchema>;

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 170);
}

export function readingTime(body: string) {
  const words = body.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatArticleDate(value: string | null, long = false) {
  if (!value) return "Non planifié";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
  }).format(new Date(value));
}
