// Les valeurs que les composants partagent avec l'application, declarees une seule fois. Une application les
// nomme (TONE.ok, BUTTON.primary), elle ne compare pas de texte a la main. Ce sont aussi les classes CSS des
// composants : renommer une valeur, c'est renommer sa classe dans le composant.

type ValueOf<T> = T[keyof T];

/* Ton d'un message ou d'un badge (classe CSS du composant). */
export const TONE = { ok: 'ok', warning: 'warning', danger: 'danger', neutral: 'neutral', accent: 'accent' } as const;
export type Tone = ValueOf<typeof TONE>;

/* Variante d'un bouton (classe CSS du composant). */
export const BUTTON = { normal: 'normal', primary: 'primary', ghost: 'ghost', danger: 'danger' } as const;
export type ButtonVariant = ValueOf<typeof BUTTON>;

/* Les couches de ce qui MASQUE la page, de la plus basse a la plus haute. La valeur est le z-index du composant,
   et c'est aussi sa priorite au clavier (focus.ts) : ce qui est affiche devant est ce qui tient le focus. Les
   deux se lisent ici, pour qu'ils ne puissent pas se contredire. Une confirmation passe devant un ecran plein :
   on peut poser une question pendant une attente.
   Le panneau « Plus » d'OpTabs (sheet) passe sous la barre d'onglets du telephone (tabs), qui reste visible et
   cliquable au-dessus de son voile ; les deux passent sous un ecran plein et une confirmation. */
export const LAYER = { sheet: 19, tabs: 20, screen: 55, confirm: 60 } as const;
export type Layer = ValueOf<typeof LAYER>;

/* Theme de l'interface (attribut data-theme de <html>, voir styles/tokens.css). */
export const THEME = { dark: 'dark', light: 'light' } as const;
export type Theme = ValueOf<typeof THEME>;
