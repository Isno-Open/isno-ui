// Ce que fait une application pour ajouter ses icones : ses symboles (passes a IconSprite) et leurs noms, ajoutes
// au registre d'isno-ui. Ici, une seule : un poele, dessine pour l'exemple.
import { ISNO_ICON } from '@isno-ui/icons';

const DEMO_ICON_NAMES = { stove: 'stove' } as const;
type DemoIconName = (typeof DEMO_ICON_NAMES)[keyof typeof DEMO_ICON_NAMES];

declare module '@isno-ui/icons' {
  interface IconRegistry extends Record<DemoIconName, true> {}
}

export const ICON = { ...ISNO_ICON, ...DEMO_ICON_NAMES } as const;

export const DEMO_SYMBOLS = `<symbol id="i-stove" viewBox="0 0 32 32">
  <rect x="7" y="4" width="18" height="24" rx="3" fill="#6B6880"/><rect x="10" y="12" width="12" height="11" rx="2" fill="#F4433C"/>
  <path d="M16 21c-2.4 0-3.4-1.8-2.6-3.6.6-1.4 1.8-1.8 1.6-3.6 1.8 1 3.8 3.2 3.6 5.2-.2 1.2-1.2 2-2.6 2z" fill="#ffb547"/>
</symbol>`;
