<script setup lang="ts">
import OpIcon from './OpIcon.vue';
import { BUTTON, type ButtonVariant } from '../kinds';
import type { IconName } from '../icons';
const props = withDefaults(defineProps<{
  variant?: ButtonVariant;
  icon?: IconName;
  wide?: boolean;
  small?: boolean;
  type?: 'button' | 'submit';
  disabled?: boolean;
  href?: string;   // un lien vers un autre site, ouvert dans un nouvel onglet, avec l'apparence du bouton
  // disabled vaut aussi pour le lien : il perd son adresse (un <a> sans href ne s'ouvre ni au clic ni au clavier)
}>(), { variant: BUTTON.normal, icon: undefined, type: 'button', href: undefined });
// Un clic sur un lien desactive ne doit pas atteindre le parent, comme sur un <button disabled> : ce
// gestionnaire passe avant celui que le parent pose (attribut transmis), et arrete la suite.
function blockWhenDisabled(e: MouseEvent) {
  if (!props.disabled) return;
  e.preventDefault();
  e.stopImmediatePropagation();
}
</script>

<template>
  <a v-if="href" :href="disabled ? undefined : href" target="_blank" rel="noopener" class="op-btn"
     :class="[variant, { wide, small, disabled }]" :aria-disabled="disabled ? 'true' : undefined" @click="blockWhenDisabled">
    <OpIcon v-if="icon" :name="icon" size="1.15em" /><slot />
  </a>
  <button v-else :type="type" class="op-btn" :class="[variant, { wide, small }]" :disabled="disabled">
    <OpIcon v-if="icon" :name="icon" size="1.15em" /><slot />
  </button>
</template>

<style scoped>
.op-btn{text-decoration:none;appearance:none;font:inherit;font-weight:600;font-size:.9rem;padding:10px 18px;border-radius:var(--radius-btn);border:1px solid var(--border);background:var(--surface);color:var(--text);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:border-color .14s,filter .14s,background .14s}
.op-btn:hover:not(:disabled):not(.disabled){border-color:var(--accent-line)}
.op-btn.primary{background:var(--accent);border-color:var(--accent);color:var(--accent-fg);box-shadow:0 6px 16px color-mix(in srgb,var(--accent) 30%,transparent)}
.op-btn.primary:hover:not(:disabled):not(.disabled){filter:brightness(1.07)}
.op-btn.ghost{background:transparent}
.op-btn.danger{color:var(--danger);border-color:color-mix(in srgb,var(--danger) 35%,var(--border))}
.op-btn.danger:hover:not(:disabled):not(.disabled){background:color-mix(in srgb,var(--danger) 10%,transparent)}
.op-btn.wide{width:100%}
.op-btn.small{padding:5px 11px;font-size:.8rem}
.op-btn:disabled,.op-btn.disabled{opacity:.5;cursor:default}
</style>
