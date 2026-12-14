// Garder le clavier DANS ce qui masque la page (une confirmation, un ecran plein) : tant que c'est affiche, la
// page derriere ne doit pas etre atteignable au clavier. Sinon on peut, a l'aveugle, relancer une action
// pendant que le boitier redemarre, ou valider autre chose que la question posee.
//
// Une seule definition, pour OpConfirm et OpScreen :
// sous UN invariant : tant qu'un conteneur est affiche, le focus ne peut pas etre hors de celui du dessus.
//   - le focus entre dans le conteneur, et tout focus qui en sort y est ramene ;
//   - Tab et Maj+Tab tournent entre ses elements activables ;
//   - Echap appelle `onEscape`, si le conteneur en a un ;
//   - quand un conteneur se ferme, le focus va dans celui qui reste au-dessus ; quand le dernier se ferme, il
//     revient a qui l'avait avant le premier.
// Plusieurs conteneurs peuvent se superposer (une confirmation par-dessus un ecran plein), s'ouvrir dans la meme
// mise a jour ou dans n'importe quel ordre, se fermer de meme : c'est l'invariant qui decide, pas un cas par cas.
// « Le dessus » est ce qui est affiche devant : la couche du conteneur (LAYER), qui est aussi son z-index.
import { nextTick, type Ref } from 'vue';
import type { Layer } from './kinds';

const ESCAPE = 'Escape';
const TAB = 'Tab';
const FOCUSABLE = 'a[href],button,input,select,textarea,summary,[tabindex]';

interface Scope { container: Ref<HTMLElement | null>; layer: Layer; onEscape?: () => void; last: HTMLElement | null }
/* La pile des conteneurs affiches, le dernier arrive au-dessus, et qui avait le focus avant le premier. */
const scopes: Scope[] = [];
let origin: Element | null = null;
/* Le conteneur du dessus : celui qui est AFFICHE devant les autres, donc de la couche la plus haute (kinds.ts,
   LAYER, qui est aussi son z-index), et le plus recent a couche egale. Pas simplement le dernier arrive : un ecran
   plein ouvert pendant qu'une confirmation attend passe DERRIERE elle, il ne doit pas lui prendre le clavier.
   Un conteneur monte hors de la page (jamais attache, ou deja retire) ne tient rien. */
function top(): Scope | undefined {
  let best: Scope | undefined;
  for (const scope of scopes) {
    if (scope.container.value?.isConnected && (!best || scope.layer >= best.layer)) best = scope;
  }
  return best;
}

/* Ce qui peut VRAIMENT recevoir le focus. Le selecteur ne suffit pas : un bouton dans une section repliee, sous
   un element cache ou inerte, ou sorti du tour par tabindex, reste candidat. Lui donner le focus echoue en
   silence : le focus resterait derriere, et le tour buterait sur lui. */
function rendered(el: HTMLElement): boolean {
  /* checkVisibility, quand le navigateur l'a, connait tout (display, visibility, content-visibility). */
  if (typeof el.checkVisibility === 'function') return el.checkVisibility({ visibilityProperty: true });
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    const style = getComputedStyle(node);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
  }
  return true;
}
function canFocus(el: HTMLElement, container: HTMLElement): boolean {
  /* Sorti du tour par l'auteur de la page. On lit l'attribut : la propriete tabIndex d'un <summary> n'est pas
     la meme d'un moteur a l'autre. */
  const declared = el.getAttribute('tabindex');
  if (declared !== null && Number(declared) < 0) return false;
  /* Inactif, lui-meme ou par un <fieldset disabled> qui le contient : c'est ce que dit :disabled, la ou un
     attribut [disabled] ne voit que l'element. */
  if (el.matches(':disabled') || el.closest('fieldset[disabled]')) return false;
  for (let node: HTMLElement | null = el; node && node !== container.parentElement; node = node.parentElement) {
    if (node.hidden || node.hasAttribute('inert')) return false;
    /* Dans un <details> replie, seul son <summary> reste atteignable. */
    const parent: HTMLElement | null = node.parentElement;
    if (parent instanceof HTMLDetailsElement && !parent.open && !(node.tagName === 'SUMMARY' && node === parent.querySelector(':scope > summary'))) return false;
  }
  return rendered(el);
}
function focusables(scope: Scope): HTMLElement[] {
  const container = scope.container.value;
  return container ? Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(el => canFocus(el, container)) : [];
}

/* Donne le focus au premier candidat qui le PREND, sinon au conteneur. Le filtre ci-dessus ecarte ce qu'on sait
   infocalisable ; cette verification couvre le reste. Un candidat dont le focus() ne fait rien, pour une raison
   qu'on n'a pas prevue, ne peut donc ni laisser le focus dehors ni arreter le tour : on passe au suivant. */
function focusFirstTaker(candidates: readonly HTMLElement[], container: HTMLElement): void {
  for (const candidate of candidates) {
    candidate.focus();
    if (document.activeElement === candidate) return;
  }
  container.focus();
}

/* Garder le focus dans le conteneur du dessus : sur ce qui l'avait la derniere fois s'il est toujours la,
   sinon sur son premier controle, sinon sur le conteneur lui-meme. */
function focusInto(scope: Scope): void {
  const container = scope.container.value;
  if (!container?.isConnected) return;
  const inside = focusables(scope);
  const remembered = scope.last && inside.includes(scope.last) ? [scope.last] : [];
  focusFirstTaker([...remembered, ...inside], container);
}

/* Tab et Maj+Tab : le tour se fait ICI, pas par le navigateur. On part du controle qui a le focus et on avance
   (ou on recule) en boucle jusqu'au premier qui prend le focus. Laisser le navigateur passer au suivant, c'etait
   le laisser sortir du conteneur des que le dernier candidat se revelait infocalisable. */
function moveFocus(scope: Scope, container: HTMLElement, backward: boolean): void {
  const inside = focusables(scope);
  const from = document.activeElement instanceof HTMLElement ? inside.indexOf(document.activeElement) : -1;
  /* Hors du tour (focus sur le conteneur, ou parti ailleurs) : Tab mene au premier, Maj+Tab au dernier. */
  const start = from === -1 ? (backward ? 0 : inside.length - 1) : from;
  const ordered = inside.map((_, k) => inside[(((start + (backward ? -1 - k : 1 + k)) % inside.length) + inside.length) % inside.length])
    .filter((el): el is HTMLElement => el !== undefined);
  focusFirstTaker(ordered, container);
}

function onKey(e: KeyboardEvent): void {
  const scope = top();
  const container = scope?.container.value;
  if (!scope || !container) return;
  if (e.key === ESCAPE) { if (scope.onEscape) { e.preventDefault(); scope.onEscape(); } return; }
  if (e.key !== TAB) return;
  /* Toujours retenu : rien d'activable dedans (un simple message d'attente), et Tab ne mene nulle part,
     surtout pas derriere. */
  e.preventDefault();
  moveFocus(scope, container, e.shiftKey);
}

/* L'INVARIANT, tenu ici et nulle part ailleurs : tant qu'un conteneur est sur la pile, le focus ne peut pas
   etre hors de celui du dessus. Tout focus qui en sort (un clic, un focus pose par le code, un autofocus, un
   autre conteneur qui se ferme) y est ramene aussitot. */
function onFocusIn(e: FocusEvent): void {
  const scope = top();
  const container = scope?.container.value;
  if (!scope || !container) return;
  const target = e.target;
  if (target instanceof HTMLElement && container.contains(target)) { if (target !== container) scope.last = target; return; }
  focusInto(scope);
}

function listen(on: boolean): void {
  if (on) { document.addEventListener('keydown', onKey); document.addEventListener('focusin', onFocusIn); }
  else { document.removeEventListener('keydown', onKey); document.removeEventListener('focusin', onFocusIn); }
}

/* Un conteneur qui garde le clavier. `container` doit pouvoir recevoir le focus (tabindex="-1") : c'est lui
   qui le prend quand il ne contient rien d'activable. */
export function useFocusScope(container: Ref<HTMLElement | null>, layer: Layer, onEscape?: () => void): { takeOver: () => Promise<void>; release: () => void } {
  const scope: Scope = { container, layer, onEscape, last: null };
  return {
    async takeOver() {
      if (scopes.includes(scope)) return;
      /* Le premier conteneur retient qui avait le focus AVANT tout : c'est la seule cible de restitution, quand
         le dernier s'en va. Deux conteneurs ouverts dans la meme mise a jour n'en retiennent donc qu'une. */
      if (!top()) origin = document.activeElement;
      if (scopes.length === 0) listen(true);
      scopes.push(scope);
      await nextTick();
      /* Le focus va dans le conteneur du dessus, qui n'est pas forcement celui-ci : un autre a pu arriver
         dans la meme mise a jour. */
      const above = top();
      if (above) focusInto(above);
    },
    release() {
      const at = scopes.indexOf(scope);
      if (at === -1) return;
      scopes.splice(at, 1);
      scope.last = null;
      if (scopes.length === 0) listen(false);
      const above = top();
      if (above) {
        /* Il reste un conteneur : le focus va (ou reste) dans celui du dessus. Un conteneur recouvert qui
           disparait ne deplace donc rien, et celui du dessus qui se ferme rend la main a celui d'en dessous. */
        const active = document.activeElement;
        if (!(active instanceof HTMLElement && above.container.value?.contains(active))) focusInto(above);
        return;
      }
      /* Plus personne dans la page : le focus revient a qui l'avait avant le premier conteneur. */
      if (origin instanceof HTMLElement && origin.isConnected) origin.focus();
      origin = null;
    },
  };
}
