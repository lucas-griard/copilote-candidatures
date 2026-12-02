-- Jeu de données FICTIF pour tester l'appli (aucune donnée réelle).
-- Ajoute 4 expériences au premier compte existant (le tien, inscriptions fermées).
-- À exécuter dans Supabase > SQL Editor. Elles portent le tag « fictif » :
-- tu pourras toutes les supprimer depuis l'appli quand tu saisiras tes vraies expériences.

insert into public.experiences
  (user_id, titre, organisation, date_debut, date_fin, contexte, actions, resultat, competences, tags)
select u.id, v.*
from (select id from auth.users order by created_at limit 1) as u,
(values
  ('Stage en optimisation logistique', 'Société Exemple Logistique',
   date '2025-06-02', date '2025-08-29',
   'Entrepôt de 12 000 m² avec des retards récurrents d''expédition.',
   'J''ai cartographié le flux de préparation de commandes et proposé un nouveau plan de rangement.',
   'Délai moyen de préparation réduit de 18 % en 8 semaines (donnée fictive).',
   array['Excel', 'Lean', 'analyse de flux', 'gestion de projet'],
   array['stage', 'logistique', 'fictif']),
  ('Trésorier de l''association étudiante', 'Association Exemple',
   date '2024-09-01', date '2025-06-30',
   'Association de 80 membres avec un budget annuel de 15 000 €.',
   'J''ai construit le budget prévisionnel et suivi les dépenses mensuelles.',
   'Budget tenu à ±2 % sur l''année, aucun déficit (donnée fictive).',
   array['budget', 'Excel', 'rigueur'],
   array['asso', 'finance', 'fictif']),
  ('Projet d''analyse de données de ventes', 'École Exemple',
   date '2025-01-13', date '2025-03-14',
   'Projet de groupe sur un jeu de données public de ventes au détail.',
   'J''ai nettoyé les données en Python et réalisé l''analyse des segments de clients.',
   'Trois segments identifiés, recommandations présentées à un jury (donnée fictive).',
   array['Python', 'pandas', 'analyse de données', 'présentation'],
   array['projet', 'data', 'fictif']),
  ('Capitaine d''équipe sportive', 'Club Exemple',
   date '2023-09-01', null,
   'Équipe de 15 personnes, compétition régionale.',
   'J''organise les entraînements et la communication avec le club.',
   'Équipe montée d''une division en deux saisons (donnée fictive).',
   array['leadership', 'organisation', 'communication'],
   array['sport', 'leadership', 'fictif'])
) as v(titre, organisation, date_debut, date_fin, contexte, actions, resultat, competences, tags);
