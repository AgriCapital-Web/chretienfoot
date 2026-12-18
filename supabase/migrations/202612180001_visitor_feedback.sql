create table if not exists public.visitor_feedback (
  id uuid primary key default gen_random_uuid(),
  visitor_type text not null check (visitor_type in ('participant', 'volunteer', 'church_partner', 'visitor')),
  responses jsonb not null default '{}'::jsonb,
  source_page text not null default '/',
  created_at timestamptz not null default now()
);

create index if not exists visitor_feedback_created_at_idx
  on public.visitor_feedback (created_at desc);

alter table public.visitor_feedback enable row level security;

drop policy if exists "Admins can read visitor feedback" on public.visitor_feedback;
create policy "Admins can read visitor feedback"
  on public.visitor_feedback
  for select
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

grant select on public.visitor_feedback to authenticated;
grant all on public.visitor_feedback to service_role;

comment on table public.visitor_feedback is
  'Retours anonymes des visiteurs du site CHRÉTIEN FOOT. Insertion uniquement via une fonction serveur.';
