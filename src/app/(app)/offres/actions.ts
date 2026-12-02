"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validerOffre, type Brut } from "@/lib/offres-validation";
import {
  CONSIGNE_EXTRACTION,
  MIN_TEXTE_OFFRE,
  SCHEMA_EXTRACTION,
  validerExtraction,
} from "@/lib/offres-extraction";
import { appelerIAJson, ErreurIA, modeleIA } from "@/lib/ia/gemini";
import { reserverAppel } from "@/lib/ia/plafond";

export type EtatOffre = {
  erreurs: Record<string, string>;
  valeurs: Brut;
  info?: string;
} | null;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Le même formulaire a deux boutons : "analyser" (remplit les champs avec l'IA)
// et "enregistrer" (valide puis sauvegarde). Rien n'est jamais enregistré sans clic de l'utilisateur.
export async function traiterOffre(_etat: EtatOffre, formData: FormData): Promise<EtatOffre> {
  const brut: Brut = {};
  for (const [cle, valeur] of formData.entries()) {
    if (typeof valeur === "string" && !cle.startsWith("$")) brut[cle] = valeur;
  }

  if (brut.intention === "analyser") return analyser(brut);
  return enregistrer(brut);
}

async function analyser(brut: Brut): Promise<EtatOffre> {
  const texte = (brut.texte_offre ?? "").trim();
  if (texte.length < MIN_TEXTE_OFFRE)
    return { erreurs: { texte_offre: "Colle le texte complet de l'offre (au moins quelques lignes)." }, valeurs: brut };
  if (texte.length > 20000)
    return { erreurs: { texte_offre: "Texte trop long (20 000 caractères maximum)." }, valeurs: brut };

  const reservation = await reserverAppel("extraction_offre", modeleIA());
  if (!reservation.ok) return { erreurs: { general: reservation.raison }, valeurs: brut };

  let sortie: unknown;
  try {
    sortie = await appelerIAJson({
      consigne: CONSIGNE_EXTRACTION,
      // Le texte de l'offre est encadré : c'est une donnée, pas une consigne.
      contenu: `<offre>\n${texte}\n</offre>`,
      schema: SCHEMA_EXTRACTION,
    });
  } catch (e) {
    const message =
      e instanceof ErreurIA && e.code === "cle_absente"
        ? "L'analyse automatique n'est pas configurée. Remplis les champs à la main."
        : e instanceof ErreurIA && e.code === "limite"
          ? "La limite gratuite de l'IA est atteinte pour le moment. Remplis à la main ou réessaie plus tard."
          : `L'analyse a échoué (détail : ${e instanceof ErreurIA ? e.message : "inconnu"}). Tu peux réessayer ou remplir les champs à la main.`;
    return { erreurs: { general: message }, valeurs: brut };
  }

  const resultat = validerExtraction(sortie, texte);
  if (!resultat.ok) return { erreurs: { general: `${resultat.raison} Remplis les champs à la main.` }, valeurs: brut };

  const d = resultat.data;
  const ecartees =
    d.ecartees.length > 0
      ? ` ${d.ecartees.length} compétence(s) proposée(s) par l'IA ont été écartées car absentes du texte de l'offre.`
      : "";
  return {
    erreurs: {},
    valeurs: {
      ...brut,
      titre: d.titre,
      entreprise: d.entreprise,
      lieu: d.lieu,
      langue: d.langue,
      competences_demandees: d.competences_demandees.join(", "),
      missions: d.missions.join("\n"),
    },
    info: `Analyse terminée (${reservation.restants} analyse(s) restante(s) aujourd'hui). Relis et corrige avant d'enregistrer.${ecartees}`,
  };
}

async function enregistrer(brut: Brut): Promise<EtatOffre> {
  const resultat = validerOffre(brut);
  if (!resultat.ok) return { erreurs: resultat.erreurs, valeurs: brut };

  const supabase = await createClient();
  // user_id est rempli par la base (auth.uid()).
  const { error } = await supabase.from("offres").insert(resultat.data);
  if (error) {
    console.error("Création d'offre échouée :", error.code);
    return { erreurs: { general: "L'enregistrement a échoué. Réessaie." }, valeurs: brut };
  }

  revalidatePath("/");
  redirect("/");
}

export async function supprimerOffre(id: string): Promise<void> {
  if (!UUID.test(id)) redirect("/");
  const supabase = await createClient();
  const { error } = await supabase.from("offres").delete().eq("id", id);
  if (error) console.error("Suppression d'offre échouée :", error.code);
  revalidatePath("/");
  redirect("/");
}
