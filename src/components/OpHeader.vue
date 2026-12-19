<script setup lang="ts">
// L'en-tete d'une interface ISNO : logo, nom du produit et sa ligne, indicateurs d'etat, deconnexion et theme.
// Le cadre est le meme pour tous les boitiers ; l'application ne fournit que le contenu (fentes logo, title,
// indicators : des OpPill).
import { THEME, type Theme } from '../kinds';
import { uiTexts } from '../texts';

withDefaults(defineProps<{
  title: string;
  tagline?: string;
  theme: Theme;
  canLogout?: boolean;       // le boitier est protege par mot de passe
  compactIndicators?: boolean; // sur telephone, les indicateurs restent en icone + point (sinon caches)
}>(), { tagline: '', compactIndicators: false });
const emit = defineEmits<{ 'toggle-theme': []; logout: [] }>();
</script>

<template>
  <header class="header">
    <div class="brand">
      <div class="mark"><slot name="logo" /></div>
      <div class="titles">
        <h1>{{ title }} <slot name="title" /></h1>
        <div class="tag">{{ tagline }}</div>
      </div>
    </div>
    <div class="indicators" :class="{ compact: compactIndicators }" :aria-label="uiTexts.status"><slot name="indicators" /></div>
    <div class="actions">
      <button v-if="canLogout" type="button" class="icon-btn" :title="uiTexts.logout" :aria-label="uiTexts.logout" @click="emit('logout')"><svg viewBox="0 0 24 24" class="sym" aria-hidden="true"><path d="M7.5 6.3a7.5 7.5 0 1 0 9 0M12 3.5v8" /></svg></button>
      <button type="button" class="icon-btn" :title="theme === THEME.dark ? uiTexts.toLight : uiTexts.toDark"
              :aria-label="uiTexts.themeToggle" @click="emit('toggle-theme')"><svg viewBox="0 0 24 24" class="sym" aria-hidden="true"><circle cx="12" cy="12" r="8.2" /><path d="M12 3.8a8.2 8.2 0 0 1 0 16.4z" class="filled" /></svg></button>
    </div>
  </header>
</template>

<style scoped>
.header{display:flex;align-items:center;gap:14px;padding:22px 0 4px}
.brand{display:flex;align-items:center;gap:11px;margin-right:auto;min-width:0}
.mark{display:flex;flex:none}
.mark :slotted(svg){width:44px;height:44px}
h1{font-size:1.3rem;font-weight:700;letter-spacing:-.02em}
.tag{display:inline-block;margin-top:2px;font-size:.8rem;color:var(--muted)}
.indicators{display:flex;gap:7px}
.actions{display:flex;gap:8px}
.icon-btn{width:36px;height:36px;display:grid;place-items:center;border:1px solid transparent;background:var(--surface);color:var(--text);border-radius:12px;cursor:pointer;font-size:1rem}
.icon-btn:hover{border-color:var(--accent-line)}
.sym{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.sym .filled{fill:currentColor;stroke:none}
@media (max-width:520px){
  .indicators:not(.compact){display:none}
  /* Compact : l'icone et le point, sans cadre ; le libelle reste pour les lecteurs d'ecran. */
  .compact{gap:10px}
  .compact :deep(.pill){gap:4px;padding:0;background:none;border:0;color:var(--muted)}
  .compact :deep(.pill-ico){order:-1}
  .compact :deep(.pill-ico svg){width:15px;height:15px}
  .compact :deep(.lbl){position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .compact :deep(.dot){width:6px;height:6px}
}
</style>
