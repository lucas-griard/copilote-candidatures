import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";

// Client Supabase côté serveur : lit et écrit la session dans les cookies.
// Il utilise la clé publique ; c'est la sécurité par ligne (RLS) qui protège les données.
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    supabaseUrl(),
    supabaseKey(),
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (aEcrire) => {
          try {
            aEcrire.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Appelé depuis un composant serveur : l'écriture est impossible ici.
            // Sans conséquence, car proxy.ts rafraîchit déjà la session à chaque requête.
          }
        },
      },
    },
  );
}
