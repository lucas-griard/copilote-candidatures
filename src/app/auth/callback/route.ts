import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Page ouverte par le lien magique standard de Supabase (méthode « code »).
// Elle échange le code contre une session. Cette méthode exige que le lien soit ouvert
// dans le même navigateur que celui où la connexion a été demandée.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect("/");
  }
  redirect("/connexion?erreur=lien");
}
