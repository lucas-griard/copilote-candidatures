import { Suspense } from "react";
import Link from "next/link";
import { LIBELLES_STATUT, listerOffres } from "@/lib/offres";

async function Liste() {
  const offres = await listerOffres();

  if (offres.length === 0) {
    return (
      <p className="rounded-2xl bg-blanc p-6 text-brume shadow-carte">
        Aucune offre pour l&apos;instant. Ajoute une offre : colle l&apos;annonce, l&apos;appli en
        extrait les compétences demandées, et tu relis tout avant d&apos;enregistrer.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {offres.map((o) => (
        <li key={o.id}>
          <Link href={`/offres/${o.id}`} className="flex flex-col gap-2 rounded-2xl bg-blanc p-5 shadow-carte">
            <span className="text-sm font-bold text-brume">
              {o.entreprise}
              {o.lieu ? ` · ${o.lieu}` : ""}
            </span>
            <span className="font-serif text-xl leading-snug">{o.titre}</span>
            <span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  o.statut === "offre" ? "bg-citron text-marine" : "bg-glace text-marine"
                }`}
              >
                {LIBELLES_STATUT[o.statut]}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Candidatures() {
  return (
    <>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h1 className="font-serif text-4xl leading-tight">Candidatures</h1>
        <Link
          href="/offres/nouvelle"
          className="flex min-h-12 items-center rounded-xl bg-marine px-4 text-sm font-bold text-blanc"
        >
          Ajouter
        </Link>
      </div>
      <Suspense fallback={<p className="text-brume">Chargement…</p>}>
        <Liste />
      </Suspense>
    </>
  );
}
