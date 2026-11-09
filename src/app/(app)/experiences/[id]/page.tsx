import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ExperienceForm from "@/components/ExperienceForm";
import { trouverExperience } from "@/lib/experiences";
import { enregistrer, supprimer } from "../actions";

async function Edition({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const x = await trouverExperience(id);
  if (!x) notFound();

  return (
    <>
      <h1 className="mb-4 mt-2 font-serif text-4xl leading-tight">Modifier l&apos;expérience</h1>
      <ExperienceForm
        action={enregistrer.bind(null, x.id)}
        libelleBouton="Enregistrer les modifications"
        valeursInitiales={{
          titre: x.titre,
          organisation: x.organisation,
          date_debut: x.date_debut,
          date_fin: x.date_fin ?? "",
          contexte: x.contexte,
          actions: x.actions,
          resultat: x.resultat,
          competences: x.competences.join(", "),
          tags: x.tags.join(", "),
        }}
      />

      <details className="mt-6 rounded-2xl border border-filet p-4">
        <summary className="min-h-12 cursor-pointer py-3 text-sm font-bold">
          Supprimer cette expérience
        </summary>
        <p className="mb-3 text-sm text-brume">
          Cette action est définitive : l&apos;expérience disparaît de ta bibliothèque.
        </p>
        <form action={supprimer.bind(null, x.id)}>
          <button
            type="submit"
            className="min-h-12 w-full rounded-xl border-2 border-marine px-4 font-bold"
          >
            Oui, supprimer définitivement
          </button>
        </form>
      </details>
    </>
  );
}

export default function ModifierExperience({ params }: PageProps<"/experiences/[id]">) {
  return (
    <>
      <Link href="/experiences" className="text-sm font-bold text-brume">
        ← Expériences
      </Link>
      <Suspense fallback={<p className="mt-4 text-brume">Chargement…</p>}>
        <Edition params={params} />
      </Suspense>
    </>
  );
}
