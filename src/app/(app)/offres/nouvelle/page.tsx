import Link from "next/link";
import OffreForm from "@/components/OffreForm";
import { traiterOffre } from "../actions";

export default function NouvelleOffre() {
  return (
    <>
      <Link href="/" className="text-sm font-bold text-brume">
        ← Candidatures
      </Link>
      <h1 className="mb-4 mt-2 font-serif text-4xl leading-tight">Nouvelle offre</h1>
      <OffreForm action={traiterOffre} />
    </>
  );
}
