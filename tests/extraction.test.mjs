// Tests de l'extraction d'offre : la règle « zéro invention » côté offres.
// Le texte d'offre ci-dessous est fictif.
import { test } from "node:test";
import assert from "node:assert/strict";
import { validerExtraction, normaliser } from "../src/lib/offres-extraction.ts";

const OFFRE =
  "Société Exemple recherche un stagiaire Strategy & Operations à Paris. " +
  "Vous maîtrisez Excel et l'analyse de données. Vous rédigez des synthèses pour la direction. " +
  "Un bon niveau d'anglais est apprécié.";

const base = {
  titre: "Stagiaire Strategy & Operations",
  entreprise: "Société Exemple",
  lieu: "Paris",
  langue: "fr",
  competences_demandees: ["Excel", "analyse de données"],
  missions: ["Rédiger des synthèses pour la direction"],
};

test("une extraction fidèle est acceptée telle quelle", () => {
  const r = validerExtraction(base, OFFRE);
  assert.equal(r.ok, true);
  assert.deepEqual(r.data.competences_demandees, ["Excel", "analyse de données"]);
  assert.deepEqual(r.data.ecartees, []);
});

test("une compétence absente du texte est écartée (zéro invention)", () => {
  const r = validerExtraction(
    { ...base, competences_demandees: ["Excel", "Python", "machine learning"] },
    OFFRE,
  );
  assert.equal(r.ok, true);
  assert.deepEqual(r.data.competences_demandees, ["Excel"]);
  assert.deepEqual(r.data.ecartees, ["Python", "machine learning"]);
});

test("les accents et la casse ne gênent pas la comparaison", () => {
  const r = validerExtraction({ ...base, competences_demandees: ["ANALYSE DE DONNEES"] }, OFFRE);
  assert.deepEqual(r.data.competences_demandees, ["ANALYSE DE DONNEES"]);
});

test("une compétence n'est pas validée par un simple morceau de mot", () => {
  const r = validerExtraction({ ...base, competences_demandees: ["Exc"] }, OFFRE);
  assert.deepEqual(r.data.competences_demandees, []);
});

test("sans titre, la sortie est refusée", () => {
  assert.equal(validerExtraction({ ...base, titre: "  " }, OFFRE).ok, false);
});

test("une sortie qui n'est pas un objet est refusée", () => {
  assert.equal(validerExtraction("n'importe quoi", OFFRE).ok, false);
  assert.equal(validerExtraction(null, OFFRE).ok, false);
  assert.equal(validerExtraction([], OFFRE).ok, false);
});

test("des champs de mauvais type ne font pas planter", () => {
  const r = validerExtraction(
    { ...base, competences_demandees: "Excel", missions: [1, null, "ok"], langue: 5 },
    OFFRE,
  );
  assert.equal(r.ok, true);
  assert.deepEqual(r.data.competences_demandees, []);
  assert.deepEqual(r.data.missions, ["ok"]);
  assert.equal(r.data.langue, "fr");
});

test("les doublons sont supprimés", () => {
  const r = validerExtraction({ ...base, competences_demandees: ["Excel", "excel", "EXCEL"] }, OFFRE);
  assert.deepEqual(r.data.competences_demandees, ["Excel"]);
});

test("normaliser retire accents, casse et ponctuation", () => {
  assert.equal(normaliser("  Données, ÉTÉ !"), "donnees ete");
});
