import { describe, expect, it } from "vitest";
import { articleInputSchema } from "@/lib/articles";
import { yakroLaunchArticle } from "@/lib/launch-article";

describe("actualité de lancement du CHRÉTIEN FOOT TOUR", () => {
  it("est publiée avec la date et le lieu demandés", () => {
    expect(yakroLaunchArticle.status).toBe("published");
    expect(yakroLaunchArticle.publishedAt).not.toBeNull();
    expect(yakroLaunchArticle.body).toContain("1er février 2027");
    expect(yakroLaunchArticle.location).toContain("Seman");
    expect(yakroLaunchArticle.coverImage).toContain("1797551020332.jpg");
    expect(yakroLaunchArticle.seoTitle).toContain("CHRÉTIEN FOOT TOUR");
    expect(yakroLaunchArticle.ogImageUrl).toContain("1797551020332.jpg");
  });

  it("respecte les règles du formulaire d’édition", () => {
    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, coverImage: _coverImage, ...input } = yakroLaunchArticle;
    expect(articleInputSchema.safeParse(input).success).toBe(true);
  });
});
