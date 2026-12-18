export const SITE_URL = "https://chretienfoot.vercel.app";
export const SITE_NAME = "CHRÉTIEN FOOT";

export function absoluteUrl(value?: string | null) {
  if (!value) return `${SITE_URL}/images/og-chretien-foot.svg`;
  try { return new URL(value, SITE_URL).toString(); } catch { return `${SITE_URL}/images/og-chretien-foot.svg`; }
}

export function seoHead({
  title,
  description,
  path,
  image,
  type = "website",
  noindex = false,
  publishedAt,
  authorName,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  type?: "website" | "article";
  noindex?: boolean;
  publishedAt?: string | null;
  authorName?: string;
}) {
  const canonical = absoluteUrl(path);
  const ogImage = absoluteUrl(image);
  const cleanDescription = description.trim().slice(0, 160);
  const imagePath = (ogImage.split("?")[0] ?? "").toLowerCase();
  const imageType = imagePath.endsWith(".png") ? "image/png" : imagePath.endsWith(".jpg") || imagePath.endsWith(".jpeg") ? "image/jpeg" : imagePath.endsWith(".webp") ? "image/webp" : "image/svg+xml";
  return {
    meta: [
      { title },
      { name: "description", content: cleanDescription },
      { name: "robots", content: noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large" },
      { name: "author", content: SITE_NAME },
      { property: "og:locale", content: "fr_CI" },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:type", content: type },
      { property: "og:title", content: title },
      { property: "og:description", content: cleanDescription },
      { property: "og:url", content: canonical },
      { property: "og:image", content: ogImage },
      { property: "og:image:secure_url", content: ogImage },
      { property: "og:image:alt", content: title },
      { property: "og:image:type", content: imageType },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: cleanDescription },
      { name: "twitter:image", content: ogImage },
      { name: "twitter:image:alt", content: title },
    ],
    links: [{ rel: "canonical", href: canonical }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": type === "article" ? "NewsArticle" : "WebPage", name: title, headline: type === "article" ? title : undefined, description: cleanDescription, url: canonical, mainEntityOfPage: canonical, image: ogImage, datePublished: publishedAt || undefined, dateModified: publishedAt || undefined, author: type === "article" ? { "@type": "Organization", name: authorName || SITE_NAME } : undefined, publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL } }) }],
  };
}

export function articleSeo(article: {
  title: string;
  excerpt: string;
  slug: string;
  coverImage: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  ogImageUrl?: string | null;
  publishedAt?: string | null;
  authorName?: string;
}) {
  return seoHead({
    title: article.seoTitle?.trim() || `${article.title} | CHRÉTIEN FOOT`,
    description: article.seoDescription?.trim() || article.excerpt,
    path: `/actualites/${article.slug}`,
    image: article.ogImageUrl || article.coverImage,
    type: "article",
    publishedAt: article.publishedAt ?? null,
    authorName: article.authorName ?? SITE_NAME,
  });
}
