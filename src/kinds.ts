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

/* Theme de l'interface (attribut data-theme de <html>, voir styles/tokens.css). */
export const THEME = { dark: 'dark', light: 'light' } as const;
export type Theme = ValueOf<typeof THEME>;
