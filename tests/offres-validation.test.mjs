import { test } from "node:test";
import assert from "node:assert/strict";
import { validerOffre, missionsDepuisTexte, urlValide } from "../src/lib/offres-validation.ts";

const ok = { titre: "Stagiaire", entreprise: "Société Exemple" };

test("une offre minimale est acceptée", () => {
  const r = validerOffre(ok);
  assert.equal(r.ok, true);
  assert.equal(r.data.langue, "fr");
  assert.deepEqual(r.data.missions, []);
});

test("titre et entreprise sont obligatoires", () => {
  const r = validerOffre({});
  assert.equal(r.ok, false);
  assert.ok(r.erreurs.titre && r.erreurs.entreprise);
});

test("un lien javascript: est refusé", () => {
  assert.equal(urlValide("javascript:alert(1)"), false);
  assert.equal(urlValide("https://exemple.fr/offre"), true);
  assert.equal(validerOffre({ ...ok, url: "javascript:alert(1)" }).ok, false);
});

test("une mission par ligne, avec virgules conservées et puces retirées", () => {
  assert.deepEqual(missionsDepuisTexte("- Analyser, comparer\n\n• Rédiger\nRédiger"), [
    "Analyser, comparer",
    "Rédiger",
  ]);
});

test("texte d'offre trop long refusé", () => {
  assert.equal(validerOffre({ ...ok, texte_offre: "a".repeat(20001) }).ok, false);
});

test("langue inconnue => français", () => {
  assert.equal(validerOffre({ ...ok, langue: "de" }).data.langue, "fr");
  assert.equal(validerOffre({ ...ok, langue: "en" }).data.langue, "en");
});
