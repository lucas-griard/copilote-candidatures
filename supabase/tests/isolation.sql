-- Test d'isolation : un utilisateur ne doit jamais voir ni modifier les données d'un autre.
-- À exécuter dans Supabase > SQL Editor. Il crée deux utilisateurs FICTIFS, teste, puis
-- ANNULE TOUT (le script se termine volontairement par une erreur pour forcer l'annulation).
--
-- Résultat attendu : une erreur dont le message commence par « TEST RÉUSSI ».
-- Un message commençant par « ÉCHEC » signale un problème de sécurité à corriger.

do $$
declare
  a    uuid := gen_random_uuid();
  b    uuid := gen_random_uuid();
  id_a uuid;
  n    int;
begin
  insert into auth.users (id, email)
  values (a, 'test-a@exemple.invalid'), (b, 'test-b@exemple.invalid');

  -- 1. A crée une expérience et la voit.
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  insert into public.experiences (titre, organisation, date_debut)
  values ('Expérience de A', 'Org A', '2025-01-01')
  returning id into id_a;

  select count(*) into n from public.experiences;
  if n <> 1 then raise exception 'ÉCHEC : A devrait voir exactement 1 expérience, il en voit %', n; end if;

  -- 2. B ne voit rien de ce qui appartient à A.
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into n from public.experiences;
  if n <> 0 then raise exception 'ÉCHEC : B voit % expérience(s) de A', n; end if;

  -- 3. B ne peut ni modifier ni supprimer l'expérience de A (0 ligne touchée).
  update public.experiences set titre = 'Piratée par B' where id = id_a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'ÉCHEC : B a modifié l''expérience de A'; end if;

  delete from public.experiences where id = id_a;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'ÉCHEC : B a supprimé l''expérience de A'; end if;

  -- 4. B ne peut pas créer une expérience au nom de A.
  begin
    insert into public.experiences (user_id, titre, organisation, date_debut)
    values (a, 'Faux de B', 'Org B', '2025-01-01');
    raise exception 'ÉCHEC : B a pu créer une expérience au nom de A';
  exception when insufficient_privilege then
    null; -- attendu : refusé par la sécurité par ligne
  end;

  -- 5. Un visiteur non connecté n'a aucun accès.
  reset role;
  set local role anon;
  begin
    perform count(*) from public.experiences;
    raise exception 'ÉCHEC : un visiteur non connecté peut lire la table';
  exception when insufficient_privilege then
    null; -- attendu : accès refusé
  end;

  -- 6. L'expérience de A est intacte.
  reset role;
  select count(*) into n from public.experiences where id = id_a and titre = 'Expérience de A';
  if n <> 1 then raise exception 'ÉCHEC : l''expérience de A a été altérée'; end if;

  raise exception 'TEST RÉUSSI : la sécurité par ligne isole bien les utilisateurs (tout a été annulé)';
end
$$;
