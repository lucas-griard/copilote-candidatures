import { Suspense } from "react";
import Link from "next/link";
import { listerExperiences, periode } from "@/lib/experiences";

async function Liste() {
  const experiences = await listerExperiences();

  if (experiences.length === 0) {
    return (
      <p className="rounded-2xl bg-blanc p-6 text-brume shadow-carte">
        Ta bibliothèque est vide. Ajoute ta première expérience : c&apos;est à partir d&apos;elles
        que l&apos;appli comparera tes offres, sans jamais rien inventer.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {experiences.map((x) => (
        <li key={x.id}>
          <Link
            href={`/experiences/${x.id}`}
            className="flex flex-col gap-2 rounded-2xl bg-blanc p-5 shadow-carte"
          >
            <span className="text-sm font-bold text-brume">
              {x.organisation} · {periode(x.date_debut, x.date_fin)}
            </span>
            <span className="font-serif text-xl leading-snug">{x.titre}</span>
            {x.tags.length > 0 && (
              <span className="flex flex-wrap gap-2">
                {x.tags.map((t) => (
                  <span key={t} className="rounded-full bg-glace px-3 py-1 text-xs font-bold">
                    {t}
                  </span>
                ))}
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Experiences() {
  return (
    <>
      <div className="mb-4 flex items-end justify-between gap-4">
        <h1 className="font-serif text-4xl leading-tight">Expériences</h1>
        <Link
          href="/experiences/nouvelle"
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
