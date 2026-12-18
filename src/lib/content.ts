import fieldPhoto1 from "@/assets/1797551020332.jpg";
import fieldPhoto2 from "@/assets/1797551026078.jpg";
import fieldPhoto3 from "@/assets/1797551032678.jpg";
import fieldPhoto4 from "@/assets/1797551038487.jpg";
import fieldPhoto5 from "@/assets/1797551131382.jpg";
import fieldPhoto6 from "@/assets/1797551141347.jpg";
import fieldPhoto7 from "@/assets/1797551148787.jpg";
import officialLogo from "@/assets/Logo Chrétien Foot.png";

export const images = {
  hero: fieldPhoto1,
  fraternity: fieldPhoto2,
  talents: fieldPhoto3,
  youth: fieldPhoto4,
  community: fieldPhoto5,
  conference: fieldPhoto6,
  mission: fieldPhoto7,
  poster: "/images/yakro-tour-launch.svg",
  officialLogo,
};

export const navigation = [
  { label: "Mission", to: "/mission" },
  { label: "Activités", to: "/activites" },
  { label: "Reportages", to: "/actualites" },
  { label: "Yakro 2027", to: "/evenements" },
  { label: "S’engager", to: "/sengager" },
] as const;

export const values = [
  { name: "Foi", text: "Jésus-Christ au centre de chaque rencontre, sur le terrain comme dans la vie." },
  { name: "Amour", text: "Accueillir chaque jeune avec bienveillance et reconnaître sa valeur." },
  { name: "Unité", text: "Relier les églises et les quartiers par des expériences communes." },
  { name: "Discipline", text: "Grandir dans le respect, la constance et le sens des responsabilités." },
  { name: "Fair-play", text: "Respecter les règles, l’adversaire et l’esprit du collectif." },
  { name: "Excellence", text: "Développer les talents avec exigence, humilité et persévérance." },
] as const;

export const activities = [
  { number: "01", title: "Tournois inter-églises", text: "Des rencontres pour rapprocher les jeunes, encourager les talents et vivre une fraternité concrète.", image: images.hero },
  { number: "02", title: "Évangélisation & prière", text: "Des temps de Parole, de prière et de témoignage pour découvrir ou approfondir une relation avec Jésus-Christ.", image: images.fraternity },
  { number: "03", title: "Détection des talents", text: "Un accompagnement sportif exigeant qui développe aussi la discipline, la confiance et l’esprit d’équipe.", image: images.talents },
  { number: "04", title: "Formation de la jeunesse", text: "Culture biblique, entrepreneuriat, emploi, agriculture et initiation aux nouvelles compétences.", image: images.youth },
  { number: "05", title: "Actions sociales", text: "Des initiatives solidaires avec la Fondation Chrétien Vie et les opérations Ville Propre.", image: images.community },
  { number: "06", title: "Conférences & rencontres", text: "Des espaces d’écoute et de transmission pour préparer l’avenir et encourager l’engagement.", image: images.conference },
] as const;

export const contact = {
  city: "Yamoussoukro, Côte d’Ivoire",
  phonePrimary: "+225 07 88 74 90 03",
  phoneSecondary: "+225 07 58 42 90 14",
  phonePrimaryHref: "tel:+2250788749003",
  phoneSecondaryHref: "tel:+2250758429014",
  whatsapp: "https://wa.me/2250788749003",
};

export const partners = ["MIPER", "AgriCapital", "Académie Meless Dogu"] as const;
