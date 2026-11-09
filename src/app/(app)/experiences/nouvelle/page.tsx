import Link from "next/link";
import ExperienceForm from "@/components/ExperienceForm";
import { enregistrer } from "../actions";

export default function NouvelleExperience() {
  return (
    <>
      <Link href="/experiences" className="text-sm font-bold text-brume">
        ← Expériences
      </Link>
      <h1 className="mb-4 mt-2 font-serif text-4xl leading-tight">Nouvelle expérience</h1>
      <ExperienceForm
        action={enregistrer.bind(null, null)}
        valeursInitiales={{}}
        libelleBouton="Enregistrer l'expérience"
      />
    </>
  );
}
