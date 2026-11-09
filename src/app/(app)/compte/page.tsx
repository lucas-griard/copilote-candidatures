import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function deconnecter() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/connexion");
}

async function Identite() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : "";
  return (
    <p>
      Connecté en tant que <span className="font-bold">{email || "(adresse inconnue)"}</span>
    </p>
  );
}

export default function Compte() {
  return (
    <>
      <h1 className="font-serif text-4xl leading-tight">Compte</h1>
      <div className="mt-3 flex flex-col gap-4 rounded-2xl bg-blanc p-6 shadow-carte">
        <Suspense fallback={<p className="text-brume">Chargement…</p>}>
          <Identite />
        </Suspense>
        <form action={deconnecter}>
          <button
            type="submit"
            className="min-h-12 w-full rounded-xl bg-marine px-4 font-bold text-blanc"
          >
            Se déconnecter
          </button>
        </form>
      </div>
    </>
  );
}
