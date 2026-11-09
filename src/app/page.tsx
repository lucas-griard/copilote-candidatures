import { Suspense } from "react";
import { connection } from "next/server";

// Vérifie côté serveur que Supabase répond. N'expose aucune valeur au navigateur.
async function supabaseStatus(): Promise<"ok" | "ko" | "non-configure"> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return "non-configure";
  try {
    const res = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: key },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? "ok" : "ko";
  } catch {
    return "ko";
  }
}

const libelles = {
  ok: "Base de données connectée",
  ko: "Base de données injoignable",
  "non-configure": "Base de données non configurée",
} as const;

async function StatutBase() {
  await connection(); // exécuté à chaque visite, jamais figé au build
  const statut = await supabaseStatus();
  return <p className="mt-6 text-sm text-zinc-500">{libelles[statut]}</p>;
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
