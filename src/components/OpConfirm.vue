<script setup lang="ts">
// La boite de confirmation de la page (voir ask.ts) : posee une fois dans l'application, elle s'affiche quand
// une question attend. Echap ou « Annuler » refusent.
//
// Le focus ENTRE dans la boite a l'ouverture (sur « Annuler », le choix sans consequence), il y RESTE (Tab et
// Maj+Tab tournent entre ses boutons, la page derriere n'est pas atteignable), et il revient a ce qui l'avait
// avant a la fermeture. Echap et Tab s'ecoutent sur le document tant qu'une question est posee : le focus etait
// sur le bouton qui a pose la question, hors de la boite, et une ecoute posee sur la boite n'entendait rien.
//
// Sur un ecran bas (telephone couche, texte agrandi) le voile defile et la boite se borne a la hauteur de
// l'ecran : les boutons restent atteignables.
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { BUTTON } from '../kinds';
import { askState } from '../ask';
import { uiTexts } from '../texts';
import OpButton from './OpButton.vue';

const ESCAPE = 'Escape';
const box = ref<HTMLElement | null>(null);
let previous: Element | null = null;

const TAB = 'Tab';
const buttons = (): HTMLElement[] => Array.from(box.value?.querySelectorAll<HTMLElement>('button') ?? []);

function onKey(e: KeyboardEvent): void {
  /* Seule la boite AFFICHEE repond : une autre instance, hors de la page, ne touche pas au clavier. */
  if (!askState.question || !box.value?.isConnected) return;
  if (e.key === ESCAPE) { e.preventDefault(); askState.question.answer(false); return; }
  if (e.key !== TAB) return;
  /* Le focus tourne dans la boite. Sorti de la boite (clic derriere, lecteur d'ecran), il y est ramene. */
  const inside = buttons(), first = inside[0], last = inside.at(-1);
  if (!first || !last) return;
  const at = inside.indexOf(document.activeElement instanceof HTMLElement ? document.activeElement : first);
  const leaving = at === -1 || (e.shiftKey ? at === 0 : at === inside.length - 1);
  if (!leaving) return;
  e.preventDefault();
  (e.shiftKey ? last : first).focus();
}
function listen(on: boolean): void {
  if (on) document.addEventListener('keydown', onKey); else document.removeEventListener('keydown', onKey);
}

watch(() => askState.question, async (now, before) => {
  if (now && !before) {
    previous = document.activeElement;
    listen(true);
    await nextTick();
    buttons()[0]?.focus();
  } else if (!now && before) {
    listen(false);
    if (previous instanceof HTMLElement) previous.focus();
    previous = null;
  }
});
onBeforeUnmount(() => listen(false));
</script>

<template>
  <div v-if="askState.question" class="veil" role="dialog" aria-modal="true" :aria-label="askState.question.title">
    <div ref="box" class="box">
      <h2>{{ askState.question.title }}</h2>
      <p class="text">{{ askState.question.text }}</p>
      <div class="actions">
        <OpButton @click="askState.question.answer(false)">{{ uiTexts.cancel }}</OpButton>
        <OpButton :variant="askState.question.danger ? BUTTON.danger : BUTTON.primary" @click="askState.question.answer(true)">{{ askState.question.yes }}</OpButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.veil{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;overflow:auto;background:color-mix(in srgb,var(--bg) 78%,transparent)}
/* La boite ne depasse jamais l'ecran : au-dela, son contenu defile, et les boutons restent atteignables. */
.box{max-height:calc(100dvh - 40px);overflow:auto;width:min(430px,100%);background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:var(--pad);box-shadow:var(--shadow)}
.text{color:var(--muted);font-size:.92rem;margin:10px 0 20px}
.actions{display:flex;gap:9px;flex-wrap:wrap;justify-content:flex-end}
</style>
