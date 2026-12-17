insert into public.articles (
  id, slug, title, excerpt, body, category, location, author_name,
  cover_image_url, cover_image_path, cover_alt, status, is_featured, published_at
) values (
  '10000000-0000-4000-8000-000000000004',
  'lancement-chretien-foot-tour-yamoussoukro-seman-2027',
  'CHRÉTIEN FOOT TOUR : lancement à Seman le 1er février 2027',
  'Le CHRÉTIEN FOOT TOUR sera lancé le 1er février 2027 à Seman, à Yamoussoukro. Une nouvelle étape pour rapprocher les jeunes, les communautés chrétiennes et les passionnés de football autour de la foi, du sport et de la fraternité.',
  $article$Le CHRÉTIEN FOOT TOUR prendra son départ le 1er février 2027 à Seman, dans la ville de Yamoussoukro. Ce lancement marque le début d’une dynamique de proximité portée par CHRÉTIEN FOOT : aller à la rencontre des jeunes, des églises et des communautés, en faisant du football un espace de rassemblement et de témoignage.

Le Tour veut rapprocher le terrain de football de la vie quotidienne. Au-delà du jeu, il met en avant le respect, le fair-play, la discipline, l’unité et la place de Jésus-Christ dans la vie des jeunes. Chaque étape sera une occasion de créer des liens, de faire connaître les talents et d’encourager une jeunesse responsable.

Le choix de Seman pour le lancement inscrit cette première rencontre dans la proximité avec les habitants et les acteurs locaux de Yamoussoukro. CHRÉTIEN FOOT entend construire cette initiative avec les communautés, les responsables d’églises, les bénévoles et les partenaires qui souhaitent contribuer à une action utile pour la jeunesse.

Le 1er février 2027, le rendez-vous est donné à Seman. Les informations complémentaires relatives au programme, aux modalités de participation et aux équipes seront communiquées au fur et à mesure de leur confirmation.

CHRÉTIEN FOOT TOUR. Le football rassemble. Jésus transforme les vies.$article$,
  'Événement',
  'Seman, Yamoussoukro, Côte d’Ivoire',
  'Équipe CHRÉTIEN FOOT',
  '/images/yakro-tour-launch.svg',
  null,
  'Visuel du lancement du CHRÉTIEN FOOT TOUR à Seman le 1er février 2027',
  'published',
  true,
  '2026-12-17 09:00:00+00'
)
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  body = excluded.body,
  category = excluded.category,
  location = excluded.location,
  author_name = excluded.author_name,
  cover_image_url = excluded.cover_image_url,
  cover_image_path = null,
  cover_alt = excluded.cover_alt,
  status = 'published',
  is_featured = true,
  published_at = excluded.published_at,
  updated_at = now();
