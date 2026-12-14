<script setup lang="ts">
// La boite de confirmation de la page (voir ask.ts) : posee une fois dans l'application, elle s'affiche quand
// une question attend. Echap ou « Annuler » refusent.
//
// Le focus ENTRE dans la boite a l'ouverture (sur « Annuler », le choix sans consequence) et revient a ce qui
// l'avait avant a la fermeture. Echap s'ecoute sur le document tant qu'une question est posee : le focus etait
// sur le bouton qui a pose la question, hors de la boite, et une ecoute posee sur la boite n'entendait rien.
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { BUTTON } from '../kinds';
import { askState } from '../ask';
import { uiTexts } from '../texts';
import OpButton from './OpButton.vue';

const ESCAPE = 'Escape';
const box = ref<HTMLElement | null>(null);
let previous: Element | null = null;

function onKey(e: KeyboardEvent): void {
  if (e.key === ESCAPE && askState.question) { e.preventDefault(); askState.question.answer(false); }
}
function listen(on: boolean): void {
  if (on) document.addEventListener('keydown', onKey); else document.removeEventListener('keydown', onKey);
}

watch(() => askState.question, async (now, before) => {
  if (now && !before) {
    previous = document.activeElement;
    listen(true);
    await nextTick();
    box.value?.querySelector<HTMLElement>('button')?.focus();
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
.veil{position:fixed;inset:0;z-index:60;display:grid;place-items:center;padding:20px;background:color-mix(in srgb,var(--bg) 78%,transparent)}
.box{width:min(430px,100%);background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:var(--pad);box-shadow:var(--shadow)}
.text{color:var(--muted);font-size:.92rem;margin:10px 0 20px}
.actions{display:flex;gap:9px;flex-wrap:wrap;justify-content:flex-end}
</style>
