import { describe, expect, it } from "vitest";
import { articleInputSchema, readingTime, slugify } from "@/lib/articles";

const validArticle = {
  slug: "yakro-2027",
  title: "Yakro 2027 prend forme",
  excerpt: "Un rendez-vous pour rassembler la jeunesse autour de la foi.",
  body: "Le football permet de créer des liens entre les jeunes et les églises. Cette rencontre porte une vision de fraternité et de transmission pour toute une génération.",
  category: "Événement",
  location: "Yamoussoukro",
  authorName: "Équipe CHRÉTIEN FOOT",
  coverImageUrl: "/__l5e/assets-v1/image.jpg",
  coverImagePath: null,
  coverAlt: "Jeunes footballeurs réunis",
  seoTitle: null,
  seoDescription: null,
  ogImageUrl: null,
  status: "published" as const,
  isFeatured: false,
  publishedAt: "2026-12-17T12:00:00.000Z",
  images: [],
};

describe("règles éditoriales", () => {
  it("normalise un titre accentué en adresse lisible", () => {
    expect(slugify("CHRÉTIEN FOOT : Yakro 2027 !")).toBe("chretien-foot-yakro-2027");
  });

  it("refuse un article publié sans date", () => {
    const result = articleInputSchema.safeParse({ ...validArticle, publishedAt: null });
    expect(result.success).toBe(false);
  });

  it("accepte un brouillon sans date de publication", () => {
    const result = articleInputSchema.safeParse({ ...validArticle, status: "draft", publishedAt: null });
    expect(result.success).toBe(true);
  });

  it("calcule au moins une minute de lecture", () => {
    expect(readingTime("Le football rassemble")).toBe(1);
  });
});
