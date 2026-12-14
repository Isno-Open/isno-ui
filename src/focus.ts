// Garder le clavier DANS ce qui masque la page (une confirmation, un ecran plein) : tant que c'est affiche, la
// page derriere ne doit pas etre atteignable au clavier. Sinon on peut, a l'aveugle, relancer une action
// pendant que le boitier redemarre, ou valider autre chose que la question posee.
//
// Une seule definition, pour OpConfirm et OpScreen :
//   - a la prise en main, on retient qui avait le focus et on le met dans le conteneur ;
//   - Tab et Maj+Tab tournent entre ses elements activables, et y ramenent un focus qui en serait sorti ;
//   - Echap appelle `onEscape`, si le conteneur en a un ;
//   - a la restitution, le focus revient a qui l'avait.
// Plusieurs conteneurs peuvent se superposer (une confirmation par-dessus un ecran plein) : seul le dernier
// arrive repond au clavier, et il rend la main au precedent.
import { nextTick, type Ref } from 'vue';

const ESCAPE = 'Escape';
const TAB = 'Tab';
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]';

interface Scope { container: Ref<HTMLElement | null>; onEscape?: () => void; previous: Element | null }
const scopes: Scope[] = [];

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

function onKey(e: KeyboardEvent): void {
  const scope = scopes.at(-1);
  const container = scope?.container.value;
  /* Seul un conteneur AFFICHE repond : une instance hors de la page ne touche pas au clavier. */
  if (!scope || !container?.isConnected) return;
  if (e.key === ESCAPE) { if (scope.onEscape) { e.preventDefault(); scope.onEscape(); } return; }
  if (e.key !== TAB) return;
  const inside = focusables(scope), first = inside[0], last = inside.at(-1);
  /* Rien d'activable dedans (un simple message d'attente) : Tab ne mene nulle part, surtout pas derriere. */
  if (!first || !last) { e.preventDefault(); container.focus(); return; }
  const at = document.activeElement instanceof HTMLElement ? inside.indexOf(document.activeElement) : -1;
  const leaving = at === -1 || (e.shiftKey ? at === 0 : at === inside.length - 1);
  if (!leaving) return;
  e.preventDefault();
  (e.shiftKey ? last : first).focus();
}

/* Un conteneur qui garde le clavier. `container` doit pouvoir recevoir le focus (tabindex="-1") : c'est lui
   qui le prend quand il ne contient rien d'activable. */
export function useFocusScope(container: Ref<HTMLElement | null>, onEscape?: () => void): { takeOver: () => Promise<void>; release: () => void } {
  const scope: Scope = { container, onEscape, previous: null };
  return {
    async takeOver() {
      if (scopes.includes(scope)) return;
      scope.previous = document.activeElement;
      if (scopes.length === 0) document.addEventListener('keydown', onKey);
      scopes.push(scope);
      await nextTick();
      if (!scopes.includes(scope)) return;   // rendu entre-temps
      (focusables(scope)[0] ?? container.value)?.focus();
    },
    release() {
      const at = scopes.indexOf(scope);
      if (at === -1) return;
      const covering = scopes[at + 1];
      scopes.splice(at, 1);
      if (scopes.length === 0) document.removeEventListener('keydown', onKey);
      if (covering) {
        /* Ce conteneur etait RECOUVERT par un autre, toujours affiche (l'ecran plein disparait pendant qu'une
           confirmation attend). Le focus ne bouge pas : il est dans celui du dessus. Rendre le focus ici
           l'enverrait derriere une question encore posee, ou Entree activerait un controle de la page. Celui du
           dessus heritait d'un element de ce conteneur, qui disparait : il herite donc de la cible d'origine. */
        covering.previous = scope.previous;
      } else if (scope.previous instanceof HTMLElement && scope.previous.isConnected) {
        scope.previous.focus();
      }
      scope.previous = null;
    },
  };
}
