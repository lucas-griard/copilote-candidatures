import "server-only";

// Seul fichier qui parle à l'IA. Pour changer de fournisseur (ex. Claude), on ne modifie que ce fichier.
// La clé reste côté serveur : jamais envoyée au navigateur.

export type CodeErreurIA = "cle_absente" | "limite" | "reseau" | "reponse";

export class ErreurIA extends Error {
  constructor(
    public code: CodeErreurIA,
    message: string,
  ) {
    super(message);
  }
}

export function modeleIA(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.8-flash";
}

const MODELE_SECOURS = "gemini-3.5-flash-lite";

/**
 * Envoie une consigne + un contenu, et renvoie le JSON demandé (non encore validé).
 * Si le modèle principal est saturé (503) ou indisponible (404), on tente un modèle de secours.
 */
export async function appelerIAJson(opts: {
  consigne: string;
  contenu: string;
  schema: object;
}): Promise<unknown> {
  const modeles = [modeleIA(), MODELE_SECOURS].filter((m, i, t) => t.indexOf(m) === i);
  let derniere: unknown;
  for (const modele of modeles) {
    try {
      return await appelerModele(modele, opts);
    } catch (e) {
      derniere = e;
      const repliable = e instanceof ErreurIA && e.code === "reponse" && /^HTTP (503|404)/.test(e.message);
      if (!repliable) throw e;
    }
  }
  throw derniere;
}

async function appelerModele(
  modele: string,
  opts: { consigne: string; contenu: string; schema: object },
): Promise<unknown> {
  // On retire espaces et guillemets éventuels collés par erreur autour de la clé.
  const cle = process.env.GEMINI_API_KEY?.trim().replace(/^["']+|["']+$/g, "").trim();
  if (!cle) throw new ErreurIA("cle_absente", "Clé GEMINI_API_KEY absente.");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modele)}:generateContent`;

  let reponse: Response;
  try {
    reponse = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": cle },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: opts.consigne }] },
        contents: [{ role: "user", parts: [{ text: opts.contenu }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: opts.schema,
          temperature: 0,
        },
      }),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    throw new ErreurIA("reseau", "L'IA n'a pas répondu à temps.");
  }

  if (reponse.status === 429) throw new ErreurIA("limite", "Limite gratuite de l'IA atteinte.");
  if (!reponse.ok) {
    // On ne journalise que le code HTTP, jamais le contenu.
    // Le statut Google (ex. NOT_FOUND, INVALID_ARGUMENT) décrit le problème sans contenir tes textes.
    let statut = "";
    try {
      const corps = await reponse.json();
      if (typeof corps?.error?.status === "string") statut = corps.error.status;
      // Message technique de Google (sur le paramètre ou la clé), tronqué.
      if (typeof corps?.error?.message === "string")
        statut += ` — ${corps.error.message.replace(/\s+/g, " ").slice(0, 200)}`;
    } catch {
      // corps illisible : on garde le seul code HTTP
    }
    console.error("Appel IA refusé, code HTTP :", reponse.status, statut);
    // Pour une clé refusée, on indique seulement sa longueur et ses 3 premiers caractères (jamais la clé).
    const aide = /API key/i.test(statut) ? ` [clé reçue : ${cle.length} caractères, commence par « ${cle.slice(0, 3)} »]` : "";
    throw new ErreurIA("reponse", `HTTP ${reponse.status}${statut ? ` ${statut}` : ""}${aide}`);
  }

  try {
    const json = await reponse.json();
    const texte = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof texte !== "string") throw new Error("vide");
    return JSON.parse(texte);
  } catch {
    throw new ErreurIA("reponse", "Réponse de l'IA illisible.");
  }
}
