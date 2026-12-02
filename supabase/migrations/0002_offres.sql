-- Jalon 2 : offres de stage + journal d'usage de l'IA.
-- À exécuter une seule fois dans Supabase > SQL Editor (après 0001).
-- Règle du projet : toute table a un user_id et la sécurité par ligne (RLS).

create table public.offres (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null default auth.uid()
                        references auth.users (id) on delete cascade,
  titre               text not null check (char_length(titre) between 1 and 200),
  entreprise          text not null check (char_length(entreprise) between 1 and 200),
  lieu                text not null default '' check (char_length(lieu) <= 200),
  url                 text not null default '' check (char_length(url) <= 2000),
  texte_offre         text not null default '' check (char_length(texte_offre) <= 20000),
  competences_demandees text[] not null default '{}' check (cardinality(competences_demandees) <= 40),
  missions            text[] not null default '{}' check (cardinality(missions) <= 40),
  langue              text not null default 'fr' check (langue in ('fr', 'en')),
  statut              text not null default 'a_postuler'
                        check (statut in ('a_postuler', 'postule', 'test_en_ligne', 'entretien', 'refus', 'offre')),
  date_candidature    date,
  date_relance        date,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index offres_user_id_idx on public.offres (user_id);

-- Réutilise la fonction créée en 0001.
create trigger offres_set_updated_at
before update on public.offres
for each row execute function public.set_updated_at();

alter table public.offres enable row level security;

create policy "offres_select_own" on public.offres
  for select to authenticated using (user_id = (select auth.uid()));

create policy "offres_insert_own" on public.offres
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "offres_update_own" on public.offres
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "offres_delete_own" on public.offres
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.offres from anon;

-- Journal d'usage : métadonnées uniquement (jamais le texte envoyé ni reçu).
-- Sert au plafond quotidien d'appels à l'IA.
create table public.usage_log (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid()
                references auth.users (id) on delete cascade,
  jour        date not null default current_date,
  type_appel  text not null check (char_length(type_appel) between 1 and 50),
  modele      text not null default '' check (char_length(modele) <= 100),
  created_at  timestamptz not null default now()
);

create index usage_log_user_jour_idx on public.usage_log (user_id, jour);

alter table public.usage_log enable row level security;

create policy "usage_log_select_own" on public.usage_log
  for select to authenticated using (user_id = (select auth.uid()));

create policy "usage_log_insert_own" on public.usage_log
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "usage_log_update_own" on public.usage_log
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "usage_log_delete_own" on public.usage_log
  for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.usage_log from anon;
