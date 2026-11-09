import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function envoyerLien(formData: FormData) {
  "use server";
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) redirect("/connexion?erreur=email");

  // Adresse du site telle que vue par le navigateur (Supabase n'accepte que les adresses
  // de sa liste « Redirect URLs » ; sinon il renvoie vers la « Site URL »).
  const h = await headers();
  const hote = h.get("x-forwarded-host") ?? h.get("host");
  const protocole = h.get("x-forwarded-proto") ?? "https";

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${protocole}://${hote}/auth/callback` },
  });
  if (error) {
    // Le code d'erreur technique n'est pas une donnée personnelle : on l'affiche pour diagnostiquer.
    const code = error.code ?? String(error.status ?? "inconnu");
    console.error("Échec de l'envoi du lien de connexion :", code);
    const type =
      error.status === 429 || code === "over_email_send_rate_limit" ? "limite" : "envoi";
    redirect(`/connexion?erreur=${type}&code=${encodeURIComponent(code)}`);
  }

  // L'adresse email n'est volontairement pas mise dans l'URL.
  redirect("/connexion?envoye=1");
}

// Explications des codes d'erreur Supabase les plus fréquents.
const detailsCodes: Record<string, string> = {
  email_address_not_authorized:
    "L'envoi d'emails gratuit de Supabase n'écrit qu'aux membres de ton organisation Supabase : utilise l'adresse email de ton compte Supabase.",
  signup_disabled: "Les inscriptions sont désactivées dans Supabase et ce compte n'existe pas encore.",
  email_provider_disabled: "La connexion par email est désactivée dans Supabase (Sign In / Providers).",
  over_email_send_rate_limit: "Limite d'envois d'emails atteinte : réessaie dans une heure.",
};

const erreurs: Record<string, string> = {
  email: "Cette adresse email ne semble pas valide.",
  limite: "Trop de demandes pour le moment. Réessaie dans quelques minutes.",
  envoi: "L'envoi du lien a échoué. Réessaie dans un instant.",
  lien: "Ce lien n'est plus valable. Demande-en un nouveau ci-dessous.",
};

async function Message({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = await searchParams;
  if (p.envoye) {
    return (
      <p role="status" className="rounded-xl bg-citron px-4 py-3 text-sm font-bold">
        Lien envoyé ! Ouvre ta boîte mail et clique dessus (pense aux spams). Ouvre-le dans
        le même navigateur que cette page.
      </p>
    );
  }
  const message = typeof p.erreur === "string" ? erreurs[p.erreur] : undefined;
  if (!message) return null;
  const code = typeof p.code === "string" ? p.code : undefined;
  return (
    <div role="alert" className="flex flex-col gap-1 rounded-xl border border-marine px-4 py-3 text-sm">
      <p className="font-bold">{message}</p>
      {code && detailsCodes[code] && <p>{detailsCodes[code]}</p>}
      {code && <p className="text-brume">Code technique : {code}</p>}
    </div>
  );
}

export default function Connexion({ searchParams }: PageProps<"/connexion">) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <div>
        <h1 className="font-serif text-4xl leading-tight">Copilote de candidatures</h1>
        <p className="mt-2 text-brume">
          Connecte-toi avec ton adresse email : tu reçois un lien, sans mot de passe à retenir.
        </p>
      </div>

      <Suspense fallback={null}>
        <Message searchParams={searchParams} />
      </Suspense>

      <form action={envoyerLien} className="flex flex-col gap-4 rounded-2xl bg-blanc p-6 shadow-carte">
        <label htmlFor="email" className="text-sm font-bold">
          Adresse email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="prenom.nom@exemple.fr"
          className="min-h-12 rounded-xl border border-filet bg-blanc px-4 text-base outline-none focus:border-marine focus:ring-2 focus:ring-marine/20"
        />
        <button
          type="submit"
          className="min-h-12 rounded-xl bg-marine px-4 text-base font-bold text-blanc"
        >
          Recevoir mon lien de connexion
        </button>
      </form>
    </main>
  );
}
