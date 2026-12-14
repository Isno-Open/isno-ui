// Une question a deux reponses, posee DANS la page : les boites du navigateur (alert, confirm, prompt) sont
// interdites dans les interfaces ISNO. OpConfirm l'affiche ; l'application appelle ask(...) et attend la reponse.
//
//   if (await ask('Supprimer ce firmware ?', 'Il sera effacé de la carte.', 'Supprimer', true)) { ... }
import { reactive } from 'vue';

export interface Question {
  title: string;
  text: string;
  yes: string;               // le libelle du bouton qui confirme : le geste, pas « OK »
  danger: boolean;           // le geste detruit quelque chose : le bouton en porte la couleur
  answer: (confirmed: boolean) => void;
}

export const askState = reactive<{ question: Question | null }>({ question: null });

/* Une seule question a la fois : une seconde, posee avant la reponse a la premiere, refuse celle-ci. */
export function ask(title: string, text: string, yes: string, danger = false): Promise<boolean> {
  askState.question?.answer(false);
  return new Promise(resolve => {
    askState.question = { title, text, yes, danger, answer: confirmed => { askState.question = null; resolve(confirmed); } };
  });
}
