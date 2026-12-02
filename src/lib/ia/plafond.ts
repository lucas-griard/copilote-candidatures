import "server-only";
import { createClient } from "@/lib/supabase/server";

// Plafond quotidien : au-delà, le serveur refuse l'appel (protège le quota gratuit).
export const PLAFOND_APPELS_PAR_JOUR = 20;

/**
 * Compte les appels du jour puis en réserve un. Réservation AVANT l'appel :
 * un appel qui échoue compte quand même, c'est la version prudente.
 * Le journal ne contient que des métadonnées (jour, type, modèle), jamais le texte.
 */
export async function reserverAppel(
  typeAppel: string,
  modele: string,
): Promise<{ ok: true; restants: number } | { ok: false; raison: string }> {
  const supabase = await createClient();
  const jour = new Date().toISOString().slice(0, 10); // même jour (UTC) que le défaut de la base

  const { count, error } = await supabase
    .from("usage_log")
    .select("id", { count: "exact", head: true })
    .eq("jour", jour);
  if (error) {
    console.error("Lecture du journal d'usage impossible :", error.code);
    return { ok: false, raison: "Impossible de vérifier ton quota du jour. Réessaie." };
  }

  const dejaUtilises = count ?? 0;
  if (dejaUtilises >= PLAFOND_APPELS_PAR_JOUR) {
    return {
      ok: false,
      raison: `Plafond de ${PLAFOND_APPELS_PAR_JOUR} analyses par jour atteint. Tu peux remplir l'offre à la main, ou revenir demain.`,
    };
  }

  const { error: erreurInsertion } = await supabase
    .from("usage_log")
    .insert({ jour, type_appel: typeAppel, modele });
  if (erreurInsertion) {
    console.error("Écriture du journal d'usage impossible :", erreurInsertion.code);
    return { ok: false, raison: "Impossible d'enregistrer ton quota du jour. Réessaie." };
  }

  return { ok: true, restants: PLAFOND_APPELS_PAR_JOUR - dejaUtilises - 1 };
}
