export const SITE_URL = "https://chretienfoot.vercel.app";
export const SITE_NAME = "CHRÉTIEN FOOT";
export const BRAND_LOGO = "/brand/chretien-foot-20261218.png";

export function absoluteUrl(value?: string | null) {
  if (!value) return `${SITE_URL}${BRAND_LOGO}`;
  try { return new URL(value, SITE_URL).toString(); } catch { return `${SITE_URL}${BRAND_LOGO}`; }
}

export function seoHead({
  title,
  description,
  path,
  image,
  video,
  type = "website",
  noindex = false,
  publishedAt,
  authorName,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  video?: string | null;
  type?: "website" | "article";
  noindex?: boolean;
  publishedAt?: string | null;
  authorName?: string;
}) {
  const canonical = absoluteUrl(path);
  const ogImage = absoluteUrl(image || BRAND_LOGO);
  const ogVideo = video ? absoluteUrl(video) : null;
  const imagePath = new URL(ogImage).pathname.toLowerCase();
  const imageMime = imagePath.endsWith(".jpg") || imagePath.endsWith(".jpeg") ? "image/jpeg" : imagePath.endsWith(".webp") ? "image/webp" : imagePath.endsWith(".svg") ? "image/svg+xml" : "image/png";
  const cleanDescription = description.trim().slice(0, 160);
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
      { property: "og:image:type", content: imageMime },
      { property: "og:image:alt", content: title.includes("TOUR") || title.includes("Seman") ? "Photographie du lancement CHRÉTIEN FOOT TOUR" : "Visuel officiel CHRÉTIEN FOOT" },
      ...(ogVideo ? [
        { property: "og:video", content: ogVideo },
        { property: "og:video:secure_url", content: ogVideo },
        { property: "og:video:type", content: "video/mp4" },
      ] : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: cleanDescription },
      { name: "twitter:image", content: ogImage },
      { name: "twitter:image:alt", content: title.includes("TOUR") || title.includes("Seman") ? "Photographie du lancement CHRÉTIEN FOOT TOUR" : "Visuel officiel CHRÉTIEN FOOT" },
    ],
    links: [{ rel: "canonical", href: canonical }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({ "@context": "https://schema.org", "@type": type === "article" ? "NewsArticle" : "WebPage", name: title, headline: type === "article" ? title : undefined, description: cleanDescription, url: canonical, mainEntityOfPage: canonical, image: ogImage, video: ogVideo ? { "@type": "VideoObject", name: title, description: cleanDescription, contentUrl: ogVideo } : undefined, datePublished: publishedAt || undefined, dateModified: publishedAt || undefined, author: type === "article" ? { "@type": "Organization", name: authorName || SITE_NAME } : undefined, publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: { "@type": "ImageObject", url: absoluteUrl(BRAND_LOGO) } } }) }],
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
    image: article.ogImageUrl || article.coverImage || BRAND_LOGO,
    type: "article",
    publishedAt: article.publishedAt ?? null,
    authorName: article.authorName ?? SITE_NAME,
  });
}
