<script setup lang="ts">
// La boite de confirmation de la page (voir ask.ts) : posee une fois dans l'application, elle s'affiche quand
// une question attend. Echap ou « Annuler » refusent.
import { BUTTON } from '../kinds';
import { askState } from '../ask';
import { uiTexts } from '../texts';
import OpButton from './OpButton.vue';
</script>

<template>
  <div v-if="askState.question" class="veil" role="dialog" aria-modal="true" :aria-label="askState.question.title"
       @keydown.esc="askState.question.answer(false)">
    <div class="box">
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
