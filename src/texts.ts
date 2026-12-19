// Les textes que les composants ecrivent eux-memes (libelles d'accessibilite, ecran de connexion, champ fichier).
// En francais par defaut ; une application traduite les remplace par setUiTexts, a tout moment (le changement de
// langue se voit sans recharger). Les textes de l'application, eux, passent par les proprietes et les fentes.
import { reactive } from 'vue';

export interface UiTexts {
  chooseFile: string;          // OpFileInput, bouton
  noFile: string;              // OpFileInput, aucun fichier choisi
  nothingToShow: string;       // OpTable, tableau vide
  remove: string;              // OpTagBox, croix d'une etiquette
  tabs: string;                // OpTabs, nom de la barre
  more: string;                // OpTabs, bouton des onglets en trop sur telephone
  sections: string;            // OpSubtabs, nom de la barre
  status: string;              // OpHeader, nom des indicateurs
  logout: string;              // OpHeader
  toLight: string;             // OpHeader, bouton de theme en sombre
  toDark: string;              // OpHeader, bouton de theme en clair
  themeToggle: string;         // OpHeader, nom du bouton de theme
  signalReceived: string;      // SignalBars, titre
  loginHelp: string;           // OpLogin
  password: string;            // OpLogin
  wrongPassword: string;       // OpLogin
  connecting: string;          // OpLogin, pendant la verification
  connect: string;             // OpLogin
  cancel: string;              // OpConfirm, le bouton qui refuse
}

export const uiTexts: UiTexts = reactive({
  chooseFile: 'Choisir un fichier',
  noFile: 'aucun fichier choisi',
  nothingToShow: 'Rien à afficher.',
  remove: 'Retirer',
  tabs: 'Onglets',
  more: 'Plus',
  sections: 'Sections',
  status: 'État du boîtier',
  logout: 'Se déconnecter',
  toLight: 'Passer en thème clair',
  toDark: 'Passer en thème sombre',
  themeToggle: 'Thème clair / sombre',
  signalReceived: 'Signal reçu',
  loginHelp: 'Interface protégée par mot de passe.',
  password: 'Mot de passe',
  wrongPassword: 'Mot de passe incorrect.',
  connecting: 'Connexion…',
  connect: 'Se connecter',
  cancel: 'Annuler',
} satisfies UiTexts);

export function setUiTexts(texts: Partial<UiTexts>): void {
  Object.assign(uiTexts, texts);
}
