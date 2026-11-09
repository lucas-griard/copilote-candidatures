// Adresse du projet Supabase, nettoyée : on ne garde que « https://xxxx.supabase.co ».
// Évite les erreurs 404 si l'adresse saisie dans Vercel contient un « / » final
// ou un chemin en trop (par exemple /rest/v1/).
export function supabaseUrl(): string {
  const brute = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!brute) throw new Error("NEXT_PUBLIC_SUPABASE_URL est manquante");
  return new URL(brute).origin;
}

export function supabaseKey(): string {
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!cle) throw new Error("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY est manquante");
  return cle;
}
