# Copilote de candidatures

Appli web pour gérer des candidatures de stage : bibliothèque d'expériences, analyse d'offre + matching, réponses et lettres, pipeline de suivi. Propriétaire : Lucas (étudiant MiM ESSEC, bases Python/VBA, premier déploiement web). Interface en français, mobile first, fond clair uniquement.

## Façon de travailler avec Lucas

- Expliquer chaque choix d'architecture en 2-3 phrases simples (Lucas doit pouvoir le défendre en entretien).
- Un jalon à la fois, petites étapes testables, un commit clair par étape.
- Fin de jalon : ce qui marche, comment le tester, ce qui a été décidé sans demander.
- Demander avant tout ce qui est coûteux à défaire : schéma de base, architecture, suppression de données.
- Si une étape échoue deux fois : s'arrêter, expliquer simplement, proposer des options.
- Suivi d'avancement dans PLAN.md.

## Règle de conception n°1 : ZÉRO INVENTION

L'appli n'invente jamais une expérience, un chiffre ou une compétence.

- Tout texte généré s'appuie uniquement sur la bibliothèque d'expériences de l'utilisateur.
- Les appels à l'API Claude renvoient du JSON structuré : chaque phrase/paragraphe liste les identifiants des expériences utilisées.
- Le serveur VALIDE la sortie : un identifiant inexistant (ou n'appartenant pas à l'utilisateur) => sortie rejetée.
- L'interface affiche les sources sous chaque passage généré.
- Si l'offre demande ce que l'utilisateur n'a pas, l'appli le signale, ne l'invente pas.
- L'utilisateur valide toujours avant usage. Aucun envoi automatique, jamais.
- La limite de mots est comptée par le code, pas par le modèle.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Supabase : auth par lien magique, Postgres, Row Level Security (RLS)
- API Anthropic appelée UNIQUEMENT côté serveur. Modèle = variable d'environnement `ANTHROPIC_MODEL` (défaut : `claude-sonnet-5-5`)
- Déploiement : Vercel (déploiement auto à chaque push sur `main`)

## Conventions

- Toute table a une colonne `user_id` et une politique RLS. Aucune exception.
- Plafond de dépense : 1 € par jour (table `usage_log`, métadonnées uniquement). Au-delà, le serveur refuse l'appel.
- Clé API et secrets : jamais côté client, jamais dans Git. `.env.local` est dans `.gitignore` ; `.env.example` documente les variables sans valeurs.
- Aucune donnée personnelle dans les logs ni dans le dépôt. Les tests utilisent un jeu de données fictif.
- Stocker le strict minimum. Prévoir « Supprimer mon compte et toutes mes données ».
- Textes de l'interface en français.
- Commits : message court à l'impératif, en français.

## Hors périmètre V1 (ne PAS construire)

Connexion Gmail, envoi automatique de candidatures, préparation d'entretien, statistiques avancées, multi-utilisateurs ouvert au public, paiement, génération/adaptation de CV.

## Commandes utiles

- `npm install` : installer les dépendances
- `npm run dev` : lancer l'appli en local (http://localhost:3000)
- `npm run build` : vérifier que le projet compile (à lancer avant chaque push)
- `npm run lint` : vérifier la qualité du code
- `npm test` : tests automatiques (schéma SQL : user_id + RLS sur chaque table)

## Attention : version de Next.js

Cette version de Next.js (16.x) diffère de ce que connaît Claude. Avant d'écrire du code Next.js, lire le guide concerné dans `node_modules/next/dist/docs/` (voir AGENTS.md).

## Design : ambiance « Marine » (choisie par Lucas)

Fond clair uniquement. Tokens définis dans `src/app/globals.css` (classes Tailwind `bg-glace`, `text-marine`, `text-brume`, `bg-citron`, `bg-blanc`, `border-filet`, `shadow-carte`).

- Fond Glace #EEF3F7, texte Marine #0F2A43, texte secondaire Brume #4A6076, accent Citron #F2C94C (relances, « Offre »), cartes blanches.
- Titres : DM Serif Display (`font-serif`). Texte : DM Sans (`font-sans`).
- Cartes arrondies (rounded-2xl) avec ombre douce ; statuts en pastilles (rounded-full) ; bouton principal Marine, texte blanc, hauteur 48 px minimum.
- Statut actif : pastille Marine pleine ; « Offre » : Citron ; relance : bandeau Citron.
- Contrastes de texte >= 4,5:1. Pas de mode sombre.

## Polices

Auto-hébergées via npm (`@fontsource/dm-sans`, `@fontsource/dm-serif-display`) : pas de `next/font/google` (inaccessible depuis l'espace de travail de Claude).
