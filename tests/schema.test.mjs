// Règle du projet : toute table a un user_id et la sécurité par ligne (RLS).
// Ce test lit les scripts SQL et échoue si une table ne respecte pas la règle.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dossier = new URL("../supabase/migrations/", import.meta.url).pathname;
const sql = readdirSync(dossier)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(join(dossier, f), "utf8"))
  .join("\n");

// Retire les commentaires pour ne pas être trompé par du texte explicatif.
const code = sql.replace(/--.*$/gm, "");

const tables = [
  ...code.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?public\.(\w+)\s*\(([\s\S]*?)\n\);/gi),
].map((m) => ({ nom: m[1], corps: m[2] }));

test("au moins une table est déclarée", () => {
  assert.ok(tables.length > 0);
});

for (const { nom, corps } of tables) {
  test(`${nom} : a une colonne user_id non nulle`, () => {
    assert.match(corps, /\buser_id\s+uuid\s+not\s+null/i);
  });

  test(`${nom} : user_id est lié à auth.users avec suppression en cascade`, () => {
    assert.match(corps, /references\s+auth\.users\s*\(id\)\s+on\s+delete\s+cascade/i);
  });

  test(`${nom} : RLS activée`, () => {
    const re = new RegExp(
      `alter\\s+table\\s+public\\.${nom}\\s+enable\\s+row\\s+level\\s+security`,
      "i",
    );
    assert.match(code, re);
  });

  for (const op of ["select", "insert", "update", "delete"]) {
    test(`${nom} : une politique ${op} existe et est limitée à user_id`, () => {
      const re = new RegExp(
        `create\\s+policy\\s+"[^"]+"\\s+on\\s+public\\.${nom}\\s+for\\s+${op}[\\s\\S]*?;`,
        "i",
      );
      const m = code.match(re);
      assert.ok(m, `politique ${op} manquante`);
      assert.match(m[0], /user_id\s*=\s*\(select\s+auth\.uid\(\)\)/i);
    });
  }

  test(`${nom} : aucun accès pour le rôle anon`, () => {
    const re = new RegExp(`revoke\\s+all\\s+on\\s+public\\.${nom}\\s+from\\s+anon`, "i");
    assert.match(code, re);
  });
}
