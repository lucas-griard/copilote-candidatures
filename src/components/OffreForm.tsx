"use client";

import { useActionState } from "react";
import type { EtatOffre } from "@/app/(app)/offres/actions";

type Props = {
  action: (etat: EtatOffre, formData: FormData) => Promise<EtatOffre>;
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

export default function OffreForm({ action }: Props) {
  const [etat, formAction, enCours] = useActionState(action, null);
  const v = etat?.valeurs ?? {};
  const e = etat?.erreurs ?? {};

  const attrs = (nom: string) => ({
    id: nom,
    name: nom,
    "aria-invalid": e[nom] ? true : undefined,
    "aria-describedby": e[nom] ? `${nom}-erreur` : `${nom}-aide`,
  });

  // Après chaque réponse du serveur, on remonte les champs avec les nouvelles valeurs.
  const cle = JSON.stringify([v.titre, v.entreprise, v.lieu, v.langue, v.competences_demandees, v.missions]);

  return (
    <form action={formAction} className="flex flex-col gap-5 rounded-2xl bg-blanc p-6 shadow-carte">
      {/* Bouton par défaut (touche Entrée) : enregistre, et ne consomme jamais d'analyse par accident. */}
      <button type="submit" name="intention" value="enregistrer" className="sr-only" tabIndex={-1} aria-hidden="true" />

      {e.general && (
        <p role="alert" className="rounded-xl border border-marine px-4 py-3 text-sm font-bold">
          {e.general}
        </p>
      )}
      {etat?.info && (
        <p role="status" className="rounded-xl bg-glace px-4 py-3 text-sm">
          {etat.info}
        </p>
      )}

      <Champ
        nom="texte_offre"
        libelle="Texte de l'offre"
        aide="Colle l'annonce complète. Elle est envoyée à l'IA pour pré-remplir les champs ci-dessous ; tu valides tout avant d'enregistrer."
        erreur={e.texte_offre}
      >
        <textarea {...attrs("texte_offre")} rows={8} maxLength={20000} defaultValue={v.texte_offre ?? ""} className={champ} />
      </Champ>

      <button
        type="submit"
        name="intention"
        value="analyser"
        disabled={enCours}
        className="min-h-12 rounded-xl bg-marine px-4 text-base font-bold text-blanc disabled:opacity-60"
      >
        {enCours ? "Analyse en cours…" : "Analyser l'offre"}
      </button>

      <hr className="border-filet" />

      <div key={cle} className="flex flex-col gap-5">
        <Champ nom="titre" libelle="Intitulé du poste *" erreur={e.titre}>
          <input {...attrs("titre")} type="text" maxLength={200} defaultValue={v.titre ?? ""} className={champ} />
        </Champ>

        <Champ nom="entreprise" libelle="Entreprise *" erreur={e.entreprise}>
          <input {...attrs("entreprise")} type="text" maxLength={200} defaultValue={v.entreprise ?? ""} className={champ} />
        </Champ>

        <div className="grid gap-5 sm:grid-cols-2">
          <Champ nom="lieu" libelle="Lieu" erreur={e.lieu}>
            <input {...attrs("lieu")} type="text" maxLength={200} defaultValue={v.lieu ?? ""} className={champ} />
          </Champ>
          <Champ nom="langue" libelle="Langue de l'offre">
            <select id="langue" name="langue" defaultValue={v.langue ?? "fr"} className={champ}>
              <option value="fr">Français</option>
              <option value="en">Anglais</option>
            </select>
          </Champ>
        </div>

        <Champ nom="competences_demandees" libelle="Compétences demandées" aide="Séparées par des virgules." erreur={e.competences_demandees}>
          <textarea {...attrs("competences_demandees")} rows={2} defaultValue={v.competences_demandees ?? ""} className={champ} />
        </Champ>

        <Champ nom="missions" libelle="Missions" aide="Une mission par ligne." erreur={e.missions}>
          <textarea {...attrs("missions")} rows={5} defaultValue={v.missions ?? ""} className={champ} />
        </Champ>
      </div>

      <Champ nom="url" libelle="Lien de l'offre" aide="Facultatif, pour la retrouver." erreur={e.url}>
        <input {...attrs("url")} type="url" maxLength={2000} defaultValue={v.url ?? ""} className={champ} placeholder="https://" />
      </Champ>

      <button
        type="submit"
        name="intention"
        value="enregistrer"
        disabled={enCours}
        className="min-h-12 rounded-xl border-2 border-marine px-4 text-base font-bold disabled:opacity-60"
      >
        Enregistrer l&apos;offre
      </button>
    </form>
  );
}
