"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { validerExperience, type Brut } from "@/lib/experiences-validation";

export type EtatFormulaire = {
  erreurs: Record<string, string>;
  valeurs: Brut;
} | null;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// id = null : création ; sinon : modification de cette expérience.
export async function enregistrer(
  id: string | null,
  _etat: EtatFormulaire,
  formData: FormData,
): Promise<EtatFormulaire> {
  const brut: Brut = {};
  for (const [cle, valeur] of formData.entries()) {
    if (typeof valeur === "string" && !cle.startsWith("$")) brut[cle] = valeur;
  }

  const resultat = validerExperience(brut);
  if (!resultat.ok) return { erreurs: resultat.erreurs, valeurs: brut };

  const supabase = await createClient();

  if (id !== null) {
    if (!UUID.test(id)) return { erreurs: { general: "Expérience introuvable." }, valeurs: brut };
    // .select("id") permet de constater si une ligne a réellement été modifiée.
    const { data, error } = await supabase
      .from("experiences")
      .update(resultat.data)
      .eq("id", id)
      .select("id");
    if (error || !data || data.length === 0) {
      console.error("Modification d'expérience échouée :", error?.code ?? "aucune ligne");
      return { erreurs: { general: "La modification a échoué. Réessaie." }, valeurs: brut };
    }
  } else {
    // user_id est rempli par la base (auth.uid()) : le client ne peut pas le choisir.
    const { error } = await supabase.from("experiences").insert(resultat.data);
    if (error) {
      console.error("Création d'expérience échouée :", error.code);
      return { erreurs: { general: "L'enregistrement a échoué. Réessaie." }, valeurs: brut };
    }
  }

  revalidatePath("/experiences");
  redirect("/experiences");
}

export async function supprimer(id: string): Promise<void> {
  if (!UUID.test(id)) redirect("/experiences");
  const supabase = await createClient();
  const { error } = await supabase.from("experiences").delete().eq("id", id);
  if (error) console.error("Suppression d'expérience échouée :", error.code);
  revalidatePath("/experiences");
  redirect("/experiences");
}
