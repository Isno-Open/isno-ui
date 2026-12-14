<script setup lang="ts">
// Un ecran plein : il masque la page et centre son contenu. Pour ce qui suspend l'interface (le boitier
// redemarre, une etape de prise en main). Le cadre est le meme partout, seul le contenu change ; `spinner`
// ajoute le signe d'attente.
defineProps<{ spinner?: boolean }>();
</script>

<template>
  <div class="screen" role="status">
    <div class="inner">
      <div v-if="spinner" class="spin" aria-hidden="true" />
      <slot />
    </div>
  </div>
</template>

<style scoped>
.screen{position:fixed;inset:0;z-index:55;display:grid;place-items:center;padding:24px;text-align:center;background:var(--bg);overflow:auto}
.inner{max-width:440px}
.spin{width:40px;height:40px;border-radius:50%;border:3px solid var(--border);border-top-color:var(--accent);margin:0 auto 18px;animation:spin 1s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.spin{animation:none}}
.inner :deep(p){color:var(--muted);font-size:.9rem;margin:10px 0 0}
</style>
