<script setup lang="ts">
// La boite de confirmation de la page (voir ask.ts) : posee une fois dans l'application, elle s'affiche quand
// une question attend. Echap ou « Annuler » refusent.
//
// Tant qu'une question est posee, le clavier reste dans la boite (focus.ts) : le focus y entre, sur « Annuler »,
// le choix sans consequence ; Tab et Maj+Tab tournent entre ses boutons ; il revient ensuite a qui l'avait.
//
// Sur un ecran bas (telephone couche, texte agrandi) le voile defile et la boite se borne a la hauteur de
// l'ecran : les boutons restent atteignables.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { BUTTON, LAYER } from '../kinds';
import { askState } from '../ask';
import { useFocusScope } from '../focus';
import { uiTexts } from '../texts';
import OpButton from './OpButton.vue';

const box = ref<HTMLElement | null>(null);
const { takeOver, release } = useFocusScope(box, LAYER.confirm, () => askState.question?.answer(false));

watch(() => askState.question, (now, before) => {
  if (now && !before) void takeOver();
  else if (!now && before) release();
});
/* Une question posee AVANT que la boite soit montee (au demarrage de l'application) : le watch ne la voit pas
   arriver, puisqu'elle est deja la. On la prend au montage. */
onMounted(() => { if (askState.question) void takeOver(); });
onBeforeUnmount(release);
</script>

<template>
  <div v-if="askState.question" class="veil" role="dialog" aria-modal="true" :aria-label="askState.question.title" :style="{ zIndex: LAYER.confirm }">
    <div ref="box" class="box" tabindex="-1">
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
/* La couche (z-index) vient de LAYER, posee sur l'element : elle est aussi la priorite au clavier. */
.veil{position:fixed;inset:0;display:grid;place-items:center;padding:20px;overflow:auto;background:color-mix(in srgb,var(--bg) 78%,transparent)}
/* La boite ne depasse jamais l'ecran : au-dela, son contenu defile, et les boutons restent atteignables. */
.box{outline:none;max-height:calc(100dvh - 40px);overflow:auto;width:min(430px,100%);background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:var(--pad);box-shadow:var(--shadow)}
.text{color:var(--muted);font-size:.92rem;margin:10px 0 20px}
.actions{display:flex;gap:9px;flex-wrap:wrap;justify-content:flex-end}
</style>
