// Les icones communes a toutes les interfaces ISNO (assets/icons.svg.txt, symboles « i-<nom> ») : les onglets
// que chaque boitier a (Reseau, OTA, Systeme, Support, A propos, Cloud, Programmations).
//
// Une application ajoute les siennes : ses symboles passent a IconSprite (propriete symbols), et ses noms
// s'ajoutent au registre par augmentation de module, pour que le compilateur refuse un nom qui n'est dessine
// nulle part :
//
//   declare module '@isno-ui/icons' {
//     interface IconRegistry extends Record<AppIconName, true> {}
//   }
import symbols from './assets/icons.svg.txt?raw';

export const ISNO_ICON = {
  network: 'network', ota: 'ota', system: 'system', info: 'info', support: 'support', cloud: 'cloud', schedule: 'schedule',
} as const;
export type IsnoIconName = (typeof ISNO_ICON)[keyof typeof ISNO_ICON];

/* Le registre des noms d'icones : ceux d'isno-ui, plus ceux qu'ajoute l'application. */
export interface IconRegistry extends Record<IsnoIconName, true> {}
export type IconName = Extract<keyof IconRegistry, string>;

/* Les dessins des icones communes, que IconSprite pose dans la page. */
export const ISNO_ICON_SYMBOLS: string = symbols;
