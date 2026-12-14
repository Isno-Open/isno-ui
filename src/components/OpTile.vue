<script setup lang="ts">
// Une tuile : un logo, un nom et sa precision (une version), une description, puis ce qu'on peut en faire. Pour
// une liste de choses de meme nature (les firmwares d'un catalogue, les images installees). Rendue en <li> : la
// liste est un <ul class="op-tiles">, dont la grille est declaree ici, une fois.
//
// Le logo n'est affiche que s'il est EMBARQUE (adresse « data: ») : un boitier peut etre hors ligne, et sa page
// ne va rien chercher ailleurs. Sans logo, l'initiale du nom en tient la place : la grille reste alignee.
const EMBEDDED_IMAGE = 'data:image/';
defineProps<{ name: string; detail?: string; description?: string; logo?: string }>();
</script>

<template>
  <li class="op-tile">
    <div class="top">
      <img v-if="logo && logo.startsWith(EMBEDDED_IMAGE)" class="logo" :src="logo" alt="" width="52" height="52">
      <span v-else class="logo empty" aria-hidden="true">{{ name.slice(0, 1) }}</span>
      <h3 class="name">{{ name }}<span v-if="detail" class="detail">{{ detail }}</span></h3>
    </div>
    <p v-if="description" class="description">{{ description }}</p>
    <div v-if="$slots.status" class="status"><slot name="status" /></div>
    <div class="bottom">
      <slot name="progress" />
      <div class="actions"><slot name="actions" /></div>
    </div>
  </li>
</template>

<style scoped>
.op-tile{display:flex;flex-direction:column;min-width:0;padding:18px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius)}
.top{display:flex;align-items:center;gap:12px;min-width:0}
/* Un fond clair fixe derriere tout logo : on ne maitrise pas les couleurs d'un logo tiers, et un logo noir
   disparait sur le theme sombre. */
.logo{width:52px;height:52px;border-radius:var(--radius-sm);flex:none;background:#f4f6fa;padding:6px;object-fit:contain}
.logo.empty{background:transparent;border:1px dashed var(--border);display:grid;place-items:center;color:var(--muted);font-weight:700;font-size:1.2rem;text-transform:uppercase}
.name{flex:1;min-width:0;margin:0;font-size:1.08rem;font-weight:650;letter-spacing:-.01em;text-transform:none;color:var(--text);overflow-wrap:anywhere}
.detail{display:block;font-family:var(--mono);font-size:.74rem;font-weight:400;color:var(--muted);margin-top:2px}
.description{margin:13px 0 0;font-size:.87rem;line-height:1.55;color:var(--muted);display:-webkit-box;-webkit-line-clamp:4;line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.status{margin:13px 0 0;font-size:.87rem;color:var(--muted);display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.bottom{margin-top:auto;padding-top:14px;display:grid;gap:10px}
.actions{display:flex;gap:8px;flex-wrap:wrap}
.actions :deep(.op-btn){flex:1 1 auto}
</style>

<style>
/* La liste qui porte les tuiles : autant de colonnes qu'il en tient, une seule sur telephone. */
.op-tiles{list-style:none;margin:0;padding:0;display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr))}
</style>
