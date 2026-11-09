import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

// Page ouverte par le lien magique de l'email. Elle échange le jeton contre une session.
// Méthode « token_hash » : le lien fonctionne même s'il est ouvert sur un autre appareil
// que celui où tu as demandé la connexion (téléphone, ordinateur).
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;

  if (tokenHash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) redirect("/");
  }
  redirect("/connexion?erreur=lien");
}
