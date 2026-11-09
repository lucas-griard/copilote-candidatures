import { Suspense } from "react";
import { connection } from "next/server";

// Vérifie côté serveur que Supabase répond. N'expose aucune valeur au navigateur :
// seul un message court (et un code HTTP éventuel) est affiché.
async function supabaseStatus(): Promise<string> {
  const brute = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!brute || !key) return "Base de données non configurée";

  let base: URL;
  try {
    base = new URL(brute);
  } catch {
    return "Base de données : l'adresse du projet n'est pas une URL valide";
  }
  if (!base.hostname.endsWith(".supabase.co")) {
    return "Base de données : l'adresse ne ressemble pas à https://xxxx.supabase.co";
  }

  try {
    const res = await fetch(`${base.origin}/auth/v1/health`, {
      headers: { apikey: key },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return res.ok
      ? "Base de données connectée"
      : `Base de données injoignable (réponse HTTP ${res.status})`;
  } catch {
    return "Base de données injoignable (pas de réponse du serveur)";
  }
}

async function StatutBase() {
  await connection(); // exécuté à chaque visite, jamais figé au build
  const message = await supabaseStatus();
  return <p className="mt-6 text-sm text-zinc-500">{message}</p>;
}

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center p-8">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-semibold tracking-tight">
          Copilote de candidatures
        </h1>
        <p className="mt-3 text-lg text-zinc-600">
          Mise en place en cours. Bientôt : ta bibliothèque d&apos;expériences,
          l&apos;analyse d&apos;offres et le suivi de tes candidatures.
        </p>
        <Suspense
          fallback={<p className="mt-6 text-sm text-zinc-500">Vérification…</p>}
        >
          <StatutBase />
        </Suspense>
      </div>
    </main>
  );
}
