import type { Article, ArticleImage } from "./articles";
import fieldPhoto1 from "@/assets/1797551020332.jpg";
import fieldPhoto2 from "@/assets/1797551026078.jpg";
import fieldPhoto3 from "@/assets/1797551032678.jpg";
import fieldPhoto4 from "@/assets/1797551038487.jpg";
import fieldPhoto5 from "@/assets/1797551131382.jpg";
import fieldPhoto6 from "@/assets/1797551141347.jpg";
import fieldPhoto7 from "@/assets/1797551148787.jpg";

export const launchGallery: ArticleImage[] = [
  { id: "launch-photo-1", imageUrl: fieldPhoto1, imagePath: null, altText: "Rencontre de jeunes autour du football", caption: "Le football comme point de rencontre.", sortOrder: 1 },
  { id: "launch-photo-2", imageUrl: fieldPhoto2, imagePath: null, altText: "Temps de fraternité et de prière", caption: "La fraternité et la prière au cœur de la rencontre.", sortOrder: 2 },
  { id: "launch-photo-3", imageUrl: fieldPhoto3, imagePath: null, altText: "Jeunes talents réunis autour du sport", caption: "Encourager les talents et l’esprit d’équipe.", sortOrder: 3 },
  { id: "launch-photo-4", imageUrl: fieldPhoto4, imagePath: null, altText: "Jeunesse réunie pour une activité collective", caption: "Une jeunesse rassemblée et engagée.", sortOrder: 4 },
  { id: "launch-photo-5", imageUrl: fieldPhoto5, imagePath: null, altText: "Action menée auprès de la communauté", caption: "Des actions au plus près des communautés.", sortOrder: 5 },
  { id: "launch-photo-6", imageUrl: fieldPhoto6, imagePath: null, altText: "Rencontre et temps de partage", caption: "Des temps de partage et de transmission.", sortOrder: 6 },
  { id: "launch-photo-7", imageUrl: fieldPhoto7, imagePath: null, altText: "Activité de la mission Chrétien Foot", caption: "La mission se vit aussi en dehors du terrain.", sortOrder: 7 },
];

// Preserve every custom editorial cover; replace only the generic generated placeholders.\nexport function resolveArticleCoverImage(article: Article) {
  const current = article.coverImage;
  if (current && !["/images/og-chretien-foot.svg", "/images/og-yakro-tour-2027.svg", "/images/image-unavailable.svg"].includes(current)) {
    return current;
  }
  const slug = article.slug.toLocaleLowerCase("fr");
  if (slug.includes("yakro") || slug.includes("lancement")) return "/images/yakro-tour-launch.svg";
  if (slug.includes("talent") || slug.includes("detect")) return fieldPhoto3;
  if (slug.includes("eglise") || slug.includes("football-pont")) return fieldPhoto2;
  if (slug.includes("jeunesse") || slug.includes("jeune")) return fieldPhoto4;
  if (slug.includes("social") || slug.includes("communaute")) return fieldPhoto5;
  return fieldPhoto1;
}
