import "server-only";
import { createClient } from "@/lib/supabase/server";

export type Experience = {
  id: string;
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

const COLONNES =
  "id, titre, organisation, date_debut, date_fin, contexte, actions, resultat, competences, tags";

// Les requêtes passent par le client de l'utilisateur connecté : la sécurité par ligne (RLS)
// garantit qu'il ne reçoit jamais que ses propres expériences.
export async function listerExperiences(): Promise<Experience[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("experiences")
    .select(COLONNES)
    .order("date_debut", { ascending: false });
  if (error) throw new Error(`Lecture des expériences impossible (${error.code})`);
  return (data ?? []) as Experience[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function trouverExperience(id: string): Promise<Experience | null> {
  if (!UUID.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("experiences")
    .select(COLONNES)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Lecture de l'expérience impossible (${error.code})`);
  return (data as Experience | null) ?? null;
}

/** "2025-06-02" => "juin 2025" (fuseau UTC pour éviter tout décalage d'un jour). */
export function moisAnnee(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("fr-FR", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function periode(debut: string, fin: string | null): string {
  return `${moisAnnee(debut)} – ${fin ? moisAnnee(fin) : "en cours"}`;
}
