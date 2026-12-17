import { createFileRoute } from "@tanstack/react-router";
import { seoHead } from "@/lib/seo";

export const Route = createFileRoute("/confidentialite")({
  head: () => seoHead({ title: "Politique de confidentialité | CHRÉTIEN FOOT", description: "Consultez la politique de confidentialité de CHRÉTIEN FOOT : collecte, utilisation et protection des informations transmises depuis le site.", path: "/confidentialite", image: "/images/yakro-tour-launch.svg" }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <main className="section-shell py-36"><p className="eyebrow">Vos informations</p><h1 className="display-title mt-6 text-6xl md:text-8xl">Confidentialité.</h1><div className="mt-12 max-w-3xl space-y-8 text-sm leading-8 text-muted-foreground"><section><h2 className="font-display text-3xl font-bold uppercase text-foreground">Messages de contact</h2><p className="mt-3">Les informations envoyées dans le formulaire — nom, adresse e-mail, organisation, sujet et message — servent uniquement à enregistrer votre demande et à permettre à l’équipe CHRÉTIEN FOOT d’y répondre.</p></section><section><h2 className="font-display text-3xl font-bold uppercase text-foreground">Conservation et accès</h2><p className="mt-3">Les messages sont conservés dans un espace sécurisé, accessible au compte administrateur habilité. Ils ne sont pas affichés publiquement et ne sont pas vendus.</p></section><section><h2 className="font-display text-3xl font-bold uppercase text-foreground">Images et actualités</h2><p className="mt-3">Les photographies des brouillons restent privées. Seules les images associées aux reportages publiés sont rendues accessibles aux visiteurs.</p></section><section><h2 className="font-display text-3xl font-bold uppercase text-foreground">Vos demandes</h2><p className="mt-3">Pour toute question concernant un message envoyé, contactez CHRÉTIEN FOOT aux numéros indiqués sur la page Contact.</p></section></div></main>;
}
