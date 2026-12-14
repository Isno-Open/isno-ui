// Les appels HTTP vers le boitier, partages par toutes les routes d'une application. Un 401 veut dire que la
// session a expire (ou que le mot de passe vient de changer) : on previent l'application (whenUnauthorized), qui
// reaffiche la connexion si le boitier est protege.

export const HTTP_UNAUTHORIZED = 401;
export const HTTP_CONFLICT = 409;

/* Les rejets propres a cette couche (en plus des codes HTTP) : l'application les reprend dans ses propres raisons
   de refus, par leur nom. */
export const HTTP_FAILURE = {
  timeout: 'timeout',          // delai d'attente depasse (poll)
  refused: 'refused',          // refus metier sans raison (requireOk)
} as const;

/* Une reponse du boitier qui dit si elle a abouti : { ok: 0, err } pour un refus. */
export interface OkReply { ok?: number; err?: string }

let onUnauthorized: () => void = () => {};
export function whenUnauthorized(callback: () => void): void { onUnauthorized = callback; }

/* Le corps JSON d'une reponse, pris pour le type T qu'annonce l'appelant. Rien ne le verifie a l'execution : le
   contrat est tenu par les types de l'application (et ses fausses donnees, verifiees contre eux). C'est le seul
   endroit ou il est admis. Un corps vide, ou qui n'est pas du JSON, vaut {}. Un corps qui n'a pas pu etre lu
   (requete abandonnee par son delai, connexion coupee) est un echec, sauf en mode tolerant : {} passerait sinon
   pour une reponse.
   JSON.parse et non Response.json(), dont le type change selon les definitions chargees (any pour le DOM, unknown
   pour Node) : le module se verifie de meme dans le navigateur et sous Node (tsconfig.node.json). */
async function readJson<T>(r: Response, tolerant: boolean): Promise<T> {
  const text = await r.text().catch(e => (tolerant ? '' : Promise.reject(e)));
  try { return JSON.parse(text || EMPTY_JSON); } catch (e) {
    if (e instanceof SyntaxError) return JSON.parse(EMPTY_JSON);
    throw e;
  }
}
const EMPTY_JSON = '{}';

export function json<T>(url: string, options?: RequestInit): Promise<T> {
  return fetch(url, options).then(r => {
    if (r.status === HTTP_UNAUTHORIZED) { onUnauthorized(); return Promise.reject(HTTP_UNAUTHORIZED); }
    if (!r.ok) return Promise.reject(r.status);
    return readJson<T>(r, false);
  });
}
/* Corps JSON : le firmware lit le corps brut. Sans corps : POST vide. */
export function post<T = OkReply>(url: string, body?: unknown): Promise<T> {
  return json<T>(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body == null ? undefined : JSON.stringify(body) });
}
/* POST dont le refus porte sa raison dans le corps ({ ok: 0, err }, meme en 400) : on la garde pour le message. */
export async function postWithReason<T extends OkReply = OkReply>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (r.status === HTTP_UNAUTHORIZED) { onUnauthorized(); return Promise.reject(HTTP_UNAUTHORIZED); }
  const d = await readJson<T>(r, true);
  return r.ok && d.ok !== 0 ? d : Promise.reject(d.err || `HTTP ${r.status}`);
}
export const wait = (ms: number): Promise<void> => new Promise(resolve => setTimeout(resolve, ms));
/* Refus metier ({ ok: 0, err }) -> rejet, comme une erreur HTTP : les ecrans n'ont qu'un cas a traiter. */
export function requireOk<T extends OkReply>(p: Promise<T>): Promise<T> {
  return p.then(r => (r && r.ok === 0 ? Promise.reject(r.err || HTTP_FAILURE.refused) : r));
}
/* Interroge une route jusqu'a ce que le test passe (captures, balayage, etats). */
export async function poll<T>(url: string, done: (d: T) => boolean, attempts = 20, stepMs = 1000, onEach?: (d: T) => void): Promise<T> {
  for (let i = 0; i < attempts; i++) {
    await wait(stepMs);
    const d = await json<T>(url).catch(e => (e === HTTP_UNAUTHORIZED ? Promise.reject(HTTP_UNAUTHORIZED) : null));
    if (d && onEach) onEach(d);
    if (d && done(d)) return d;
  }
  return Promise.reject(HTTP_FAILURE.timeout);
}
