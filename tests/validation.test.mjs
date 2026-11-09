import { test } from "node:test";
import assert from "node:assert/strict";
import { validerExperience, listeDepuisTexte, LIMITES } from "../src/lib/experiences-validation.ts";

// Données entièrement fictives.
const base = {
  titre: "Stage exemple",
  organisation: "Société Exemple",
  date_debut: "2025-06-02",
  date_fin: "2025-08-29",
  contexte: "Contexte fictif.",
  actions: "Actions fictives.",
  resultat: "Résultat fictif : -20 % de délai.",
  competences: "Excel, Python",
  tags: "stage",
};

test("une expérience complète est acceptée", () => {
  const r = validerExperience(base);
  assert.equal(r.ok, true);
  assert.deepEqual(r.data.competences, ["Excel", "Python"]);
});

test("la date de fin est facultative (en cours)", () => {
  const r = validerExperience({ ...base, date_fin: "" });
  assert.equal(r.ok, true);
  assert.equal(r.data.date_fin, null);
});

test("titre, organisation et date de début sont obligatoires", () => {
  const r = validerExperience({ ...base, titre: "  ", organisation: "", date_debut: "" });
  assert.equal(r.ok, false);
  assert.ok(r.erreurs.titre && r.erreurs.organisation && r.erreurs.date_debut);
});

test("la fin ne peut pas précéder le début", () => {
  const r = validerExperience({ ...base, date_debut: "2025-09-01", date_fin: "2025-06-01" });
  assert.equal(r.ok, false);
  assert.ok(r.erreurs.date_fin);
});

test("les dates impossibles sont refusées", () => {
  const r = validerExperience({ ...base, date_debut: "2025-02-30" });
  assert.equal(r.ok, false);
  assert.ok(r.erreurs.date_debut);
});

test("les textes trop longs sont refusés", () => {
  const r = validerExperience({ ...base, resultat: "x".repeat(LIMITES.resultat + 1) });
  assert.equal(r.ok, false);
  assert.ok(r.erreurs.resultat);
});

test("les listes sont nettoyées : séparateurs, espaces, doublons", () => {
  assert.deepEqual(listeDepuisTexte(" Excel ,python;  EXCEL\nSQL ,, "), ["Excel", "python", "SQL"]);
});

test("trop de compétences est refusé", () => {
  const beaucoup = Array.from({ length: LIMITES.competences + 1 }, (_, i) => `c${i}`).join(",");
  const r = validerExperience({ ...base, competences: beaucoup });
  assert.equal(r.ok, false);
  assert.ok(r.erreurs.competences);
});
