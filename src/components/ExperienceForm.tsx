"use client";

import { useActionState } from "react";
import type { EtatFormulaire } from "@/app/(app)/experiences/actions";
import type { Brut } from "@/lib/experiences-validation";

type Props = {
  action: (etat: EtatFormulaire, formData: FormData) => Promise<EtatFormulaire>;
  valeursInitiales: Brut;
  libelleBouton: string;
};

const champ =
  "min-h-12 w-full rounded-xl border border-filet bg-blanc px-4 py-3 text-base outline-none focus:border-marine focus:ring-2 focus:ring-marine/20 aria-[invalid=true]:border-marine";

function Champ(props: {
  nom: string;
  libelle: string;
  aide?: string;
  erreur?: string;
  children: React.ReactNode;
}) {
  const { nom, libelle, aide, erreur, children } = props;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={nom} className="text-sm font-bold">
        {libelle}
      </label>
      {children}
      {aide && !erreur && (
        <p id={`${nom}-aide`} className="text-sm text-brume">
          {aide}
        </p>
      )}
      {erreur && (
        <p id={`${nom}-erreur`} role="alert" className="text-sm font-bold">
          {erreur}
        </p>
      )}
    </div>
  );
}

export default function ExperienceForm({ action, valeursInitiales, libelleBouton }: Props) {
  const [etat, formAction, enCours] = useActionState(action, null);
  // Après une erreur, on réaffiche ce que la personne avait saisi.
  const v = etat?.valeurs ?? valeursInitiales;
  const e = etat?.erreurs ?? {};

  const attrs = (nom: string) => ({
    id: nom,
    name: nom,
    "aria-invalid": e[nom] ? true : undefined,
    "aria-describedby": e[nom] ? `${nom}-erreur` : `${nom}-aide`,
  });

  return (
    <form action={formAction} className="flex flex-col gap-5 rounded-2xl bg-blanc p-6 shadow-carte">
      {e.general && (
        <p role="alert" className="rounded-xl border border-marine px-4 py-3 text-sm font-bold">
          {e.general}
        </p>
      )}

      <Champ nom="titre" libelle="Titre *" erreur={e.titre}>
        <input {...attrs("titre")} type="text" required maxLength={200} defaultValue={v.titre ?? ""} className={champ} placeholder="Stage en analyse de données" />
      </Champ>

      <Champ nom="organisation" libelle="Organisation *" erreur={e.organisation}>
        <input {...attrs("organisation")} type="text" required maxLength={200} defaultValue={v.organisation ?? ""} className={champ} placeholder="Société Exemple" />
      </Champ>

      <div className="grid gap-5 sm:grid-cols-2">
        <Champ nom="date_debut" libelle="Début *" erreur={e.date_debut}>
          <input {...attrs("date_debut")} type="date" required defaultValue={v.date_debut ?? ""} className={champ} />
        </Champ>
        <Champ nom="date_fin" libelle="Fin" aide="Laisse vide si c'est en cours." erreur={e.date_fin}>
          <input {...attrs("date_fin")} type="date" defaultValue={v.date_fin ?? ""} className={champ} />
        </Champ>
      </div>

      <Champ nom="contexte" libelle="Contexte" aide="Où, avec qui, dans quel but ?" erreur={e.contexte}>
        <textarea {...attrs("contexte")} rows={4} maxLength={4000} defaultValue={v.contexte ?? ""} className={champ} />
      </Champ>

      <Champ nom="actions" libelle="Ce que j'ai fait" aide="Tes actions concrètes, à la première personne." erreur={e.actions}>
        <textarea {...attrs("actions")} rows={5} maxLength={4000} defaultValue={v.actions ?? ""} className={champ} />
      </Champ>

      <Champ nom="resultat" libelle="Résultat chiffré" aide="Seuls les chiffres que tu écris ici pourront être repris dans tes textes." erreur={e.resultat}>
        <textarea {...attrs("resultat")} rows={3} maxLength={2000} defaultValue={v.resultat ?? ""} className={champ} />
      </Champ>

      <Champ nom="competences" libelle="Compétences" aide="Sépare-les par des virgules : Excel, Python, gestion de projet." erreur={e.competences}>
        <input {...attrs("competences")} type="text" defaultValue={v.competences ?? ""} className={champ} />
      </Champ>

      <Champ nom="tags" libelle="Tags" aide="Pour t'y retrouver : stage, asso, projet, sport…" erreur={e.tags}>
        <input {...attrs("tags")} type="text" defaultValue={v.tags ?? ""} className={champ} />
      </Champ>

      <button
        type="submit"
        disabled={enCours}
        className="min-h-12 rounded-xl bg-marine px-4 text-base font-bold text-blanc disabled:opacity-60"
      >
        {enCours ? "Enregistrement…" : libelleBouton}
      </button>
    </form>
  );
}
