// Le message bref en bas de l'ecran (« Enregistré », « Le boîtier a redémarré ») : un seul a la fois, il
// s'efface tout seul. OpToast l'affiche ; l'application appelle toast(texte).
import { reactive } from 'vue';

const TOAST_MS = 2600;

export const toastState = reactive<{ text: string | null }>({ text: null });

let timer: ReturnType<typeof setTimeout> | undefined;

export function toast(text: string): void {
  toastState.text = text;
  clearTimeout(timer);
  timer = setTimeout(() => { toastState.text = null; }, TOAST_MS);
}
