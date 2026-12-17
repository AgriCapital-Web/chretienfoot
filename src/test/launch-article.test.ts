import { describe, expect, it } from "vitest";
import { articleInputSchema } from "@/lib/articles";
import { yakroLaunchArticle } from "@/lib/launch-article";

describe("actualité de lancement du CHRÉTIEN FOOT TOUR", () => {
  it("est publiée avec la date et le lieu demandés", () => {
    expect(yakroLaunchArticle.status).toBe("published");
    expect(yakroLaunchArticle.publishedAt).not.toBeNull();
    expect(yakroLaunchArticle.body).toContain("1er février 2027");
    expect(yakroLaunchArticle.location).toContain("Seman");
    expect(yakroLaunchArticle.coverImage).toBe("/images/yakro-tour-launch.svg");
    expect(yakroLaunchArticle.seoTitle).toContain("CHRÉTIEN FOOT TOUR");
    expect(yakroLaunchArticle.ogImageUrl).toBe("/images/og-yakro-tour-2027.svg");
  });

  it("respecte les règles du formulaire d’édition", () => {
    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, coverImage: _coverImage, ...input } = yakroLaunchArticle;
    expect(articleInputSchema.safeParse(input).success).toBe(true);
  });
});
