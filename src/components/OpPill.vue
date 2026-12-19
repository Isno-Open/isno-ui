<script setup lang="ts">
// Un indicateur d'etat de l'en-tete (Wi-Fi, MQTT...) : un point vert quand il est actif, rouge sinon. La fente icon
// donne une petite icone devant le libelle ; l'en-tete compact (OpHeader compactIndicators) ne garde qu'elle et le point.
defineProps<{ on: boolean }>();
</script>

<template>
  <span class="pill" :class="on ? 'on' : 'off'"><span class="dot" /><span v-if="$slots.icon" class="pill-ico"><slot name="icon" /></span><span class="lbl"><slot /></span></span>
</template>

<style scoped>
.pill{display:inline-flex;align-items:center;gap:6px;font-size:.74rem;font-weight:600;padding:5px 10px;border-radius:999px;background:var(--surface-2);border:1px solid var(--border);color:var(--muted)}
.dot{width:7px;height:7px;border-radius:50%;background:var(--muted)}
.on{color:var(--text)}.on .dot{background:var(--ok);box-shadow:0 0 0 3px color-mix(in srgb,var(--ok) 22%,transparent)}
.off .dot{background:var(--danger)}
.pill-ico{display:inline-flex;margin-right:-1px}
.pill-ico :deep(svg){width:14px;height:14px}
</style>
