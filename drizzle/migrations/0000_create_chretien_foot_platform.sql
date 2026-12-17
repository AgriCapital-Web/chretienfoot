create type public.app_role as enum ('admin');
create type public.article_status as enum ('draft', 'published');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
create index user_roles_user_id_idx on public.user_roles (user_id);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users can read their own roles"
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));

create table public.admin_invitations (
  id uuid primary key default gen_random_uuid(),
  username text not null unique,
  email text not null unique,
  invited_at timestamptz,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
grant all on public.admin_invitations to service_role;
alter table public.admin_invitations enable row level security;

create or replace function public.assign_invited_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.admin_invitations
    where lower(email) = lower(new.email) and used_at is null
  ) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
    update public.admin_invitations set used_at = now()
    where lower(email) = lower(new.email) and used_at is null;
  end if;
  return new;
end;
$$;
revoke execute on function public.assign_invited_admin() from public, anon, authenticated;
grant execute on function public.assign_invited_admin() to service_role;

create trigger on_auth_user_created_assign_admin
after insert on auth.users
for each row execute function public.assign_invited_admin();

insert into public.admin_invitations (username, email)
values ('chretienfoot', 'innocentkoffi1@gmail.com');

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  body text not null,
  category text not null default 'Vie du mouvement',
  location text not null default 'Yamoussoukro',
  author_name text not null default 'Équipe CHRÉTIEN FOOT',
  cover_image_url text,
  cover_image_path text,
  cover_alt text not null default '',
  status public.article_status not null default 'draft',
  is_featured boolean not null default false,
  published_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint articles_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint articles_cover_required check (cover_image_url is not null or cover_image_path is not null),
  constraint articles_publication_date check (status = 'draft' or published_at is not null)
);
create index articles_status_published_idx on public.articles (status, published_at desc, id);
create index articles_created_by_idx on public.articles (created_by, created_at desc);
grant select on public.articles to anon, authenticated;
grant insert, update, delete on public.articles to authenticated;
grant all on public.articles to service_role;
alter table public.articles enable row level security;

create policy "Anyone can read published articles"
on public.articles for select to anon
using (status = 'published' and published_at <= now());
create policy "Admins can read every article and visitors can read published articles"
on public.articles for select to authenticated
using ((status = 'published' and published_at <= now()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can create articles"
on public.articles for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')) and created_by = (select auth.uid()));
create policy "Admins can update articles"
on public.articles for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete articles"
on public.articles for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create table public.article_images (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  image_url text,
  image_path text,
  alt_text text not null default '',
  caption text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint article_images_source_required check (image_url is not null or image_path is not null)
);
create index article_images_article_sort_idx on public.article_images (article_id, sort_order, id);
grant select on public.article_images to anon, authenticated;
grant insert, update, delete on public.article_images to authenticated;
grant all on public.article_images to service_role;
alter table public.article_images enable row level security;

create policy "Anyone can read images of published articles"
on public.article_images for select to anon
using (exists (
  select 1 from public.articles
  where articles.id = article_images.article_id
  and articles.status = 'published' and articles.published_at <= now()
));
create policy "Admins can read all article images"
on public.article_images for select to authenticated
using ((select public.has_role((select auth.uid()), 'admin')) or exists (
  select 1 from public.articles
  where articles.id = article_images.article_id
  and articles.status = 'published' and articles.published_at <= now()
));
create policy "Admins can create article images"
on public.article_images for insert to authenticated
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update article images"
on public.article_images for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete article images"
on public.article_images for delete to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  organisation text not null default '',
  subject text not null,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  constraint contact_submissions_status check (status in ('new', 'read', 'archived'))
);
create index contact_submissions_created_idx on public.contact_submissions (created_at desc, id);
grant insert on public.contact_submissions to anon, authenticated;
grant select, update on public.contact_submissions to authenticated;
grant all on public.contact_submissions to service_role;
alter table public.contact_submissions enable row level security;

create policy "Visitors can send contact messages"
on public.contact_submissions for insert to anon, authenticated
with check (true);
create policy "Admins can read contact messages"
on public.contact_submissions for select to authenticated
using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update contact messages"
on public.contact_submissions for update to authenticated
using ((select public.has_role((select auth.uid()), 'admin')))
with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins can read reportage files"
on storage.objects for select to authenticated
using (bucket_id = 'reportages' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can upload reportage files"
on storage.objects for insert to authenticated
with check (bucket_id = 'reportages' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update reportage files"
on storage.objects for update to authenticated
using (bucket_id = 'reportages' and (select public.has_role((select auth.uid()), 'admin')))
with check (bucket_id = 'reportages' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete reportage files"
on storage.objects for delete to authenticated
using (bucket_id = 'reportages' and (select public.has_role((select auth.uid()), 'admin')));

insert into public.articles (id, slug, title, excerpt, body, category, location, cover_image_url, cover_alt, status, is_featured, published_at) values
('10000000-0000-4000-8000-000000000001', 'yakro-2027-le-terrain-de-la-destinee', 'Yakro 2027 : le terrain de la destinée', 'Une génération, un terrain, une même espérance. CHRÉTIEN FOOT prépare un rendez-vous où le sport ouvre le cœur à la foi et à la fraternité.', $article$Yamoussoukro s’apprête à vivre une aventure qui dépasse le score final. Avec CHRÉTIEN FOOT YAKRO 2027, le football devient un langage commun pour rassembler les jeunes, les églises et tous ceux qui croient qu’une rencontre sportive peut transformer une vie.

Sur le terrain, chaque passe invite au respect et chaque match devient une occasion de grandir. Autour du terrain, la prière, la Parole et les moments de partage rappellent l’essentiel : nous voulons former des jeunes solides dans leur foi, responsables dans la société et fraternels dans leurs relations.

Notre ambition est simple : faire de ce rendez-vous un temps fort d’évangélisation, de découverte des talents et d’unité entre les communautés chrétiennes. Les équipes viendront avec leurs couleurs ; ils repartiront avec quelque chose de plus grand qu’un résultat.

Les églises, entreprises, institutions et personnes de bonne volonté sont invitées à devenir acteurs de cette vision. Ensemble, préparons un événement à la hauteur de l’espérance portée par la jeunesse.$article$, 'Événement', 'Yamoussoukro, Côte d’Ivoire', '/__l5e/assets-v1/77f10492-01b9-4f71-aaa4-2c54955b6a3e/hero-football.jpg', 'Jeunes footballeurs sur un terrain de Yamoussoukro au coucher du soleil', 'published', true, '2026-12-15 09:00:00+00'),
('10000000-0000-4000-8000-000000000002', 'football-pont-entre-les-eglises', 'Quand le football devient un pont entre les églises', 'Avant et après le match, un même cercle de fraternité. Le sport crée des rencontres que les différences ne peuvent pas diviser.', $article$Un ballon suffit parfois pour commencer une conversation. Il permet à des jeunes de paroisses différentes de se rencontrer, de apprendre à se connaître et de découvrir qu’ils partagent la même foi.

CHRÉTIEN FOOT place la fraternité au centre de chaque rencontre. Le fair-play n’est pas une règle secondaire : il est une manière concrète de vivre l’amour du prochain, de respecter l’adversaire et de reconnaître la valeur de chacun.

Le temps de prière qui accompagne les rencontres replace le sport dans sa juste dimension. La performance compte, mais elle ne résume pas une vie. Ce que nous construisons ensemble dépasse le terrain : des amitiés, une unité et une jeunesse tournée vers Jésus-Christ.

Le football rassemble, Jésus transforme les vies. Cette conviction guide chacune de nos actions et donne son sens à notre devise : Jésus, notre force.$article$, 'Fraternité', 'Yamoussoukro', '/__l5e/assets-v1/97cf33ae-34e9-48cf-b6ae-e9d7d5006a3e/fraternite-priere.jpg', 'Joueuses et joueurs rassemblés dans un cercle de prière', 'published', false, '2026-12-10 09:00:00+00'),
('10000000-0000-4000-8000-000000000003', 'detecter-les-talents-accompagner-des-vies', 'Détecter les talents, accompagner des vies', 'La technique se travaille. La discipline, la confiance et le sens des responsabilités se transmettent avec la même exigence.', $article$Regarder un jeune jouer, c’est apercevoir un potentiel. L’accompagner, c’est prendre le temps de comprendre son histoire, ses forces et ce qui peut l’aider à progresser bien au-delà du football.

À travers les séances sportives et les rencontres, CHRÉTIEN FOOT veut encourager les talents tout en transmettant la discipline, le respect et le goût de l’excellence. Le joueur apprend à travailler, à écouter et à servir le collectif.

Cette démarche ouvre aussi un espace pour parler d’avenir : formation, entrepreneuriat, emploi et engagement dans la communauté. Nous voulons aider chaque jeune à reconnaître les dons reçus et à les mettre au service des autres.

Notre vision reste celle d’une jeunesse de foi engagée pour Christ, dans le sport et dans la vie. Le talent est un point de départ ; la destinée se construit avec Dieu et avec les autres.$article$, 'Jeunesse', 'Yamoussoukro', '/__l5e/assets-v1/93f4f0a5-d74b-4345-972f-76c9dd0e49b4/detection-talents.jpg', 'Jeune footballeuse ivoirienne lors d’une séance d’entraînement', 'published', false, '2026-12-05 09:00:00+00');

insert into public.article_images (article_id, image_url, alt_text, caption, sort_order) values
('10000000-0000-4000-8000-000000000001', '/__l5e/assets-v1/97cf33ae-34e9-48cf-b6ae-e9d7d5006a3e/fraternite-priere.jpg', 'Cercle de fraternité entre jeunes joueurs', 'Le terrain comme lieu de rencontre et de prière.', 1),
('10000000-0000-4000-8000-000000000001', '/__l5e/assets-v1/f79b5558-fb7a-4948-87ba-5bfcc738e1ea/actions-jeunesse.jpg', 'Jeunes rassemblés autour de livres et de ballons', 'Une vision qui accompagne toute la personne.', 2),
('10000000-0000-4000-8000-000000000002', '/__l5e/assets-v1/77f10492-01b9-4f71-aaa4-2c54955b6a3e/hero-football.jpg', 'Rencontre de football à Yamoussoukro', 'Le match devient un pont entre les communautés.', 1),
('10000000-0000-4000-8000-000000000003', '/__l5e/assets-v1/f79b5558-fb7a-4948-87ba-5bfcc738e1ea/actions-jeunesse.jpg', 'Actions éducatives et sportives pour la jeunesse', 'Grandir par le sport, la foi et le service.', 1);