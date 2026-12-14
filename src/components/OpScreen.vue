<script setup lang="ts">
// Un ecran plein : il masque la page et centre son contenu. Pour ce qui suspend l'interface (le boitier
// redemarre, une etape de prise en main). Le cadre est le meme partout, seul le contenu change ; `spinner`
// ajoute le signe d'attente.
//
// Il masque la page, donc il garde aussi le clavier (focus.ts) : sans cela, Tab atteignait les boutons de la
// page derriere, et on pouvait relancer une action pendant un redemarrage.
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useFocusScope } from '../focus';
import { LAYER } from '../kinds';

defineProps<{ spinner?: boolean }>();
const screen = ref<HTMLElement | null>(null);
const { takeOver, release } = useFocusScope(screen, LAYER.screen);
onMounted(() => void takeOver());
onBeforeUnmount(release);
</script>

<template>
  <div ref="screen" class="screen" role="status" tabindex="-1" :style="{ zIndex: LAYER.screen }">
    <div class="inner">
      <div v-if="spinner" class="spin" aria-hidden="true" />
      <slot />
    </div>
  </div>
</template>

<style scoped>
/* La couche (z-index) vient de LAYER, posee sur l'element : elle est aussi la priorite au clavier. */
.screen{outline:none;position:fixed;inset:0;display:grid;place-items:center;padding:24px;text-align:center;background:var(--bg);overflow:auto}
.inner{max-width:440px}
.spin{width:40px;height:40px;border-radius:50%;border:3px solid var(--border);border-top-color:var(--accent);margin:0 auto 18px;animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.spin{animation:none}}
.inner :deep(p){color:var(--muted);font-size:.9rem;margin:10px 0 0}
</style>
