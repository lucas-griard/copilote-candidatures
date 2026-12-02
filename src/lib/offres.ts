import "server-only";
import { createClient } from "@/lib/supabase/server";

export type Statut = "a_postuler" | "postule" | "test_en_ligne" | "entretien" | "refus" | "offre";

export const LIBELLES_STATUT: Record<Statut, string> = {
  a_postuler: "À postuler",
  postule: "Postulé",
  test_en_ligne: "Test en ligne",
  entretien: "Entretien",
  refus: "Refus",
  offre: "Offre",
};

export type Offre = {
  id: string;
  titre: string;
  entreprise: string;
  lieu: string;
  url: string;
  texte_offre: string;
  competences_demandees: string[];
  missions: string[];
  langue: "fr" | "en";
  statut: Statut;
  date_candidature: string | null;
  date_relance: string | null;
};

const COLONNES =
  "id, titre, entreprise, lieu, url, texte_offre, competences_demandees, missions, langue, statut, date_candidature, date_relance";

// Comme pour les expériences : client de l'utilisateur connecté, donc la RLS filtre.
export async function listerOffres(): Promise<Offre[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("offres")
    .select(COLONNES)
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Lecture des offres impossible (${error.code})`);
  return (data ?? []) as Offre[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function trouverOffre(id: string): Promise<Offre | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("offres").select(COLONNES).eq("id", id).maybeSingle();
  if (error) throw new Error(`Lecture de l'offre impossible (${error.code})`);
  return (data as Offre | null) ?? null;
}
