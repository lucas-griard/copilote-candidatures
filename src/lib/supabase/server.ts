import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

// Client Supabase côté serveur : lit et écrit la session dans les cookies.
// Il utilise la clé publique ; c'est la sécurité par ligne (RLS) qui protège les données.
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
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
