alter table public.articles
  add column if not exists seo_title text,
  add column if not exists seo_description text,
  add column if not exists og_image_url text;

comment on column public.articles.seo_title is 'Titre SEO personnalisé de la page article';
comment on column public.articles.seo_description is 'Meta description personnalisée de la page article';
comment on column public.articles.og_image_url is 'Image Open Graph/Twitter personnalisée, URL absolue ou chemin public';
