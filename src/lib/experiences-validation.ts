// Validation d'une expérience saisie dans le formulaire.
// Fichier volontairement sans dépendance : il est testé par `npm test`.
// Les limites reprennent celles de la base (supabase/migrations/0001_experiences.sql).

export type Brut = Record<string, string>;

export type ExperienceEntree = {
  titre: string;
  organisation: string;
  date_debut: string;
  date_fin: string | null;
  contexte: string;
  actions: string;
  resultat: string;
  competences: string[];
  tags: string[];
};

export type Resultat =
  | { ok: true; data: ExperienceEntree }
  | { ok: false; erreurs: Record<string, string> };

export const LIMITES = {
  titre: 200,
  organisation: 200,
  contexte: 4000,
  actions: 4000,
  resultat: 2000,
  competences: 40,
  tags: 20,
  motCompetence: 60,
  motTag: 40,
} as const;

/** "a, b ; c\nd" => ["a", "b", "c", "d"] sans doublons (casse ignorée), ordre conservé. */
export function listeDepuisTexte(texte: string): string[] {
  const vus = new Set<string>();
  const liste: string[] = [];
  for (const brut of texte.split(/[,;\n]/)) {
    const mot = brut.trim().replace(/\s+/g, " ");
    const cle = mot.toLowerCase();
    if (mot && !vus.has(cle)) {
      vus.add(cle);
      liste.push(mot);
    }
  }
  return liste;
}

export function dateValide(valeur: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valeur)) return false;
  const d = new Date(`${valeur}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === valeur;
}

export function validerExperience(brut: Brut): Resultat {
  const erreurs: Record<string, string> = {};
  const texte = (cle: string) => (brut[cle] ?? "").trim();

  const titre = texte("titre");
  if (!titre) erreurs.titre = "Le titre est obligatoire.";
  else if (titre.length > LIMITES.titre) erreurs.titre = `Maximum ${LIMITES.titre} caractères.`;

  const organisation = texte("organisation");
  if (!organisation) erreurs.organisation = "L'organisation est obligatoire.";
  else if (organisation.length > LIMITES.organisation)
    erreurs.organisation = `Maximum ${LIMITES.organisation} caractères.`;

  const debut = texte("date_debut");
  if (!debut) erreurs.date_debut = "La date de début est obligatoire.";
  else if (!dateValide(debut)) erreurs.date_debut = "Date de début invalide.";

  const fin = texte("date_fin");
  if (fin) {
    if (!dateValide(fin)) erreurs.date_fin = "Date de fin invalide.";
    else if (dateValide(debut) && fin < debut)
      erreurs.date_fin = "La fin ne peut pas précéder le début.";
  }

  const contexte = texte("contexte");
  if (contexte.length > LIMITES.contexte) erreurs.contexte = `Maximum ${LIMITES.contexte} caractères.`;
  const actions = texte("actions");
  if (actions.length > LIMITES.actions) erreurs.actions = `Maximum ${LIMITES.actions} caractères.`;
  const resultat = texte("resultat");
  if (resultat.length > LIMITES.resultat) erreurs.resultat = `Maximum ${LIMITES.resultat} caractères.`;

  const competences = listeDepuisTexte(brut.competences ?? "");
  if (competences.length > LIMITES.competences)
    erreurs.competences = `Maximum ${LIMITES.competences} compétences.`;
  else if (competences.some((c) => c.length > LIMITES.motCompetence))
    erreurs.competences = `Chaque compétence : ${LIMITES.motCompetence} caractères maximum.`;

  const tags = listeDepuisTexte(brut.tags ?? "");
  if (tags.length > LIMITES.tags) erreurs.tags = `Maximum ${LIMITES.tags} tags.`;
  else if (tags.some((t) => t.length > LIMITES.motTag))
    erreurs.tags = `Chaque tag : ${LIMITES.motTag} caractères maximum.`;

  if (Object.keys(erreurs).length > 0) return { ok: false, erreurs };

  return {
    ok: true,
    data: {
      titre,
      organisation,
      date_debut: debut,
      date_fin: fin || null,
      contexte,
      actions,
      resultat,
      competences,
      tags,
    },
  };
}
