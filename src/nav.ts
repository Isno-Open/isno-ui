// Ce qu'affichent la barre d'onglets (OpTabs) et la barre de sections (OpSubtabs). Les identifiants sont ceux de
// l'application (ses ancres d'adresse) : les composants les rendent tels quels, types par l'application.
import type { IconName } from './icons';

export interface TabItem<Id extends string> {
  id: Id;
  label: string;
  short?: string;            // libelle de la barre du bas, sur telephone, si le libelle entier n'y tient pas
  icon: IconName;
  badge?: string;            // pastille (une mise a jour attend...) : son texte est le titre de la pastille
}

export interface SubtabItem<Id extends string> {
  id: Id;
  label: string;
}
