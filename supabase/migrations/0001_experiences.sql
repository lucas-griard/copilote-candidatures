-- Jalon 1 : bibliothèque d'expériences.
-- À exécuter une seule fois dans Supabase > SQL Editor.
-- Règle du projet : toute table a un user_id et la sécurité par ligne (RLS).

create table public.experiences (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid()
                  references auth.users (id) on delete cascade,
  titre         text not null check (char_length(titre) between 1 and 200),
  organisation  text not null check (char_length(organisation) between 1 and 200),
  date_debut    date not null,
  date_fin      date,                       -- vide = en cours
  contexte      text not null default '' check (char_length(contexte) <= 4000),
  actions       text not null default '' check (char_length(actions) <= 4000),
  resultat      text not null default '' check (char_length(resultat) <= 2000),
  competences   text[] not null default '{}' check (cardinality(competences) <= 40),
  tags          text[] not null default '{}' check (cardinality(tags) <= 20),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  check (date_fin is null or date_fin >= date_debut)
);

create index experiences_user_id_idx on public.experiences (user_id);

-- Met à jour updated_at à chaque modification.
create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger experiences_set_updated_at
before update on public.experiences
for each row execute function public.set_updated_at();

-- Sécurité par ligne : chacun ne voit et ne touche que ses propres expériences.
alter table public.experiences enable row level security;

create policy "experiences_select_own" on public.experiences
  for select to authenticated using (user_id = (select auth.uid()));

create policy "experiences_insert_own" on public.experiences
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "experiences_update_own" on public.experiences
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "experiences_delete_own" on public.experiences
  for delete to authenticated using (user_id = (select auth.uid()));

-- Aucun accès pour les visiteurs non connectés.
revoke all on public.experiences from anon;
