// Validation d'une offre saisie dans le formulaire (sans dépendance, testée par `npm test`).
// Les limites reprennent celles de la base (supabase/migrations/0002_offres.sql).
import { listeDepuisTexte } from "./experiences-validation.ts";

export type Brut = Record<string, string>;

export type OffreEntree = {
  titre: string;
  entreprise: string;
  lieu: string;
  url: string;
  texte_offre: string;
  competences_demandees: string[];
  missions: string[];
  langue: "fr" | "en";
};

export type ResultatOffre =
  | { ok: true; data: OffreEntree }
  | { ok: false; erreurs: Record<string, string> };

/** Une mission par ligne (une mission peut contenir des virgules). */
export function missionsDepuisTexte(texte: string): string[] {
  const vus = new Set<string>();
  const liste: string[] = [];
  for (const brut of texte.split("\n")) {
    const m = brut.trim().replace(/^[-•*]\s*/, "").replace(/\s+/g, " ");
    if (m && !vus.has(m.toLowerCase())) {
      vus.add(m.toLowerCase());
      liste.push(m);
    }
  }
  return liste;
}

/** Accepte uniquement http(s) : évite les liens "javascript:" affichés plus tard. */
export function urlValide(valeur: string): boolean {
  try {
    const u = new URL(valeur);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

export function validerOffre(brut: Brut): ResultatOffre {
  const erreurs: Record<string, string> = {};
  const texte = (cle: string) => (brut[cle] ?? "").trim();

  const titre = texte("titre");
  if (!titre) erreurs.titre = "L'intitulé du poste est obligatoire.";
  else if (titre.length > 200) erreurs.titre = "Maximum 200 caractères.";

  const entreprise = texte("entreprise");
  if (!entreprise) erreurs.entreprise = "L'entreprise est obligatoire.";
  else if (entreprise.length > 200) erreurs.entreprise = "Maximum 200 caractères.";

  const lieu = texte("lieu");
  if (lieu.length > 200) erreurs.lieu = "Maximum 200 caractères.";

  const url = texte("url");
  if (url && (url.length > 2000 || !urlValide(url)))
    erreurs.url = "Lien invalide (il doit commencer par https://).";

  const texteOffre = texte("texte_offre");
  if (texteOffre.length > 20000) erreurs.texte_offre = "Maximum 20 000 caractères.";

  const langue = texte("langue") === "en" ? "en" : "fr";

  const competences = listeDepuisTexte(brut.competences_demandees ?? "");
  if (competences.length > 40) erreurs.competences_demandees = "Maximum 40 compétences.";
  else if (competences.some((c) => c.length > 60))
    erreurs.competences_demandees = "Chaque compétence : 60 caractères maximum.";

  const missions = missionsDepuisTexte(brut.missions ?? "");
  if (missions.length > 40) erreurs.missions = "Maximum 40 missions.";
  else if (missions.some((m) => m.length > 300))
    erreurs.missions = "Chaque mission : 300 caractères maximum.";

  if (Object.keys(erreurs).length > 0) return { ok: false, erreurs };

  return {
    ok: true,
    data: {
      titre,
      entreprise,
      lieu,
      url,
      texte_offre: texteOffre,
      competences_demandees: competences,
      missions,
      langue,
    },
  };
}
