import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LIBELLES_STATUT, trouverOffre } from "@/lib/offres";
import { supprimerOffre } from "../actions";

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await trouverOffre(id);
  if (!o) notFound();

  return (
    <>
      <p className="mt-2 text-sm font-bold text-brume">
        {o.entreprise}
        {o.lieu ? ` · ${o.lieu}` : ""}
      </p>
      <h1 className="mb-3 font-serif text-4xl leading-tight">{o.titre}</h1>
      <p className="mb-4">
        <span className="rounded-full bg-glace px-3 py-1 text-xs font-bold">{LIBELLES_STATUT[o.statut]}</span>
      </p>

      <section className="mb-4 rounded-2xl bg-blanc p-5 shadow-carte">
        <h2 className="mb-2 font-serif text-2xl">Compétences demandées</h2>
        {o.competences_demandees.length === 0 ? (
          <p className="text-brume">Aucune compétence renseignée.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {o.competences_demandees.map((c) => (
              <li key={c} className="rounded-full bg-glace px-3 py-1 text-sm font-bold">
                {c}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mb-4 rounded-2xl bg-blanc p-5 shadow-carte">
        <h2 className="mb-2 font-serif text-2xl">Missions</h2>
        {o.missions.length === 0 ? (
          <p className="text-brume">Aucune mission renseignée.</p>
        ) : (
          <ul className="list-disc space-y-1 pl-5">
            {o.missions.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}
      </section>

      {o.url && (
        <p className="mb-4">
          <a href={o.url} target="_blank" rel="noopener noreferrer" className="font-bold underline">
            Voir l&apos;annonce d&apos;origine
          </a>
        </p>
      )}

      <p className="mb-4 rounded-2xl bg-glace p-4 text-sm text-brume">
        Prochaine étape (jalon 3) : comparer cette offre à tes expériences et signaler ce qui te manque.
      </p>

      <details className="mt-6 rounded-2xl border border-filet p-4">
        <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold">Supprimer cette offre</summary>
        <p className="mb-3 text-sm text-brume">Cette action est définitive.</p>
        <form action={supprimerOffre.bind(null, o.id)}>
          <button type="submit" className="min-h-12 w-full rounded-xl border-2 border-marine px-4 font-bold">
            Oui, supprimer définitivement
          </button>
        </form>
      </details>
    </>
  );
}

export default function DetailOffre({ params }: PageProps<"/offres/[id]">) {
  return (
    <>
      <Link href="/" className="text-sm font-bold text-brume">
        ← Candidatures
      </Link>
      <Suspense fallback={<p className="mt-4 text-brume">Chargement…</p>}>
        <Detail params={params} />
      </Suspense>
    </>
  );
}
