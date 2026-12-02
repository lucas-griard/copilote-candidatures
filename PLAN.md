# PLAN — Copilote de candidatures

Légende : [ ] à faire · [~] en cours · [x] fait

Objectif : V1 utilisable en environ 2 semaines. Si manque de temps, on coupe par le bas.

## Décisions validées

- Je code, Lucas déploie (GitHub -> Vercel automatique).
- Plafond API : 1 €/jour.
- Pas de CV en V1.
- Les 3 ambiances de design sont proposées et choisies avant le jalon 1.

## Jalon 0 — Mise en place (TERMINÉ le 9 nov. 2026)

- [x] 0.1 Dépôt local : CLAUDE.md, PLAN.md, .gitignore, premier commit
- [x] 0.2 Comptes : GitHub (lucas-griard), Supabase, Vercel, console Anthropic (0 $ de crédit : achat de 5 € avant le jalon 2)
- [x] 0.3 Projet Next.js + TypeScript + Tailwind (lint et build OK)
- [x] 0.4 Supabase (région UE) + variables d'environnement
- [x] 0.5 GitHub (privé) + Vercel + première page en ligne (« Base de données connectée » vérifié en ligne)

## Choix du design (avant jalon 1)

- [x] 3 ambiances proposées — Lucas a choisi B « Marine » (installée dans le projet : couleurs, polices, page d'accueil)

## Jalon 1 — Connexion + bibliothèque d'expériences (CRUD) (TERMINÉ le 2 déc. 2026)

- [x] 1.1 Script SQL experiences (+ test user_id/RLS), poussé
- [x] 1.2 Lucas : SQL exécuté dans Supabase (RLS non vérifiée à la main : testée en 1.5) ; reste : URL de connexion + modèle d'email
- [x] 1.3 Connexion lien magique + navigation (testée en ligne par Lucas)
- [x] 1.4 CRUD expériences (liste, création, modification, suppression) — test manuel en ligne par Lucas : à confirmer
- [x] 1.5 Test d'isolation SQL (supabase/tests/isolation.sql) : TEST RÉUSSI le 2 déc. 2026 (la RLS isole bien les utilisateurs). Jeu de données fictif prêt dans supabase/seed (à exécuter avant le jalon 3).

## Jalon 2 — Ajout d'offre + extraction

- [ ] Saisie du texte, extraction (entreprise, poste, compétences, deadline, langue), plafond de dépense

## Jalon 3 — Matching + écarts

- [ ] Classement, explications, compétences manquantes, tests « zéro invention »

## Jalon 4 — Réponses et lettres

- [ ] Génération avec sources, limite de mots, langue au choix, validation manuelle

## Jalon 5 — Pipeline

- [ ] Statuts, dates, notes, relance J+7 après « Postulé »

## Jalon 6 — Finitions

- [ ] Mobile, design final, mode démo, suppression du compte et des données, déploiement final

## Journal des décisions prises sans demander

- Dépôt privé tant que Lucas ne l'a pas relu.
- Test automatique : aucune table sans `user_id` ni RLS.
- Polices : pas de next/font/google (inaccessible depuis l'espace de travail de Claude) ; paquet npm ou fichiers locaux après le choix du design.
- Connexion : modèle d'email Supabase non modifiable sans SMTP personnalisé (plan gratuit). On utilise donc la méthode « code » (/auth/callback) : le lien doit être ouvert dans le même navigateur. La route /auth/confirm (token_hash, marche d'un appareil à l'autre) est prête pour quand un SMTP sera branché. Inscriptions à désactiver dans Supabase après la création du compte de Lucas.
- Supabase gratuit : le projet se met en pause après ~1 semaine sans activité (redémarrage ~5 min). À utiliser au moins une fois par semaine, et la veille de toute démo.
- Rappel : acheter 5 € de crédit API (console Anthropic) avant le jalon 2 ; le compte est à 0 $.
- Logs : métadonnées uniquement, jamais de texte d'offre ou d'expérience.
