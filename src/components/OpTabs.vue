<script setup lang="ts" generic="Id extends string">
// La barre d'onglets principale : une barre en segments sur PC, et une barre fixe en bas de l'ecran sur
// telephone (icone au-dessus du libelle). Sur telephone, au-dela de bottomLimit onglets, les derniers passent dans
// un panneau « Plus » qui s'ouvre au-dessus de la barre : la barre garde des cibles larges et des libelles lisibles.
//
// Le panneau ouvert garde le clavier (focus.ts), comme OpConfirm : le focus y entre, Tab et Maj+Tab tournent entre
// ses onglets, Echap le ferme, et le focus revient ensuite au bouton « Plus ». Sur un ecran bas, il se borne a la
// hauteur disponible et son contenu defile.
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import OpIcon from './OpIcon.vue';
import type { TabItem } from '../nav';
import { useFocusScope } from '../focus';
import { LAYER } from '../kinds';
import { uiTexts } from '../texts';
const props = withDefaults(defineProps<{ tabs: TabItem<Id>[]; active: Id; bottomLimit?: number }>(), { bottomLimit: 0 });
const emit = defineEmits<{ choose: [id: Id] }>();

/* Le nombre d'onglets gardes dans la barre du telephone : tous, ou bottomLimit - 1 plus le bouton « Plus ». */
const kept = computed(() => (props.bottomLimit > 0 && props.tabs.length > props.bottomLimit ? props.bottomLimit - 1 : props.tabs.length));
const overflow = computed(() => props.tabs.slice(kept.value));
const overflowActive = computed(() => overflow.value.some(t => t.id === props.active));
const open = ref(false);
function choose(id: Id): void { open.value = false; emit('choose', id); }
const sheet = ref<HTMLElement | null>(null);
const { takeOver, release } = useFocusScope(sheet, LAYER.sheet, () => { open.value = false; });
const shown = computed(() => open.value && overflow.value.length > 0);
watch(shown, s => (s ? void takeOver() : release()));
onBeforeUnmount(release);
</script>

<template>
  <nav class="op-tabs" :aria-label="uiTexts.tabs" :style="{ zIndex: LAYER.tabs }">
    <button v-for="(t, i) in tabs" :key="t.id" type="button" class="tab" :class="{ active: t.id === active, extra: i >= kept }"
            :aria-current="t.id === active ? 'page' : undefined" @click="choose(t.id)">
      <OpIcon :name="t.icon" class="ico" />
      <span class="lbl" :class="{ long: t.short }">{{ t.label }}</span>
      <span v-if="t.short" class="lbl short">{{ t.short }}</span>
      <b v-if="t.badge" class="badge-dot" :title="t.badge" :aria-label="t.badge" />
    </button>
    <button v-if="overflow.length" type="button" class="tab more" :class="{ active: overflowActive || open }" :aria-expanded="open" @click="open = !open">
      <svg class="ico dots" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="19" cy="12" r="1.9" /></svg>
      <span class="lbl">{{ uiTexts.more }}</span>
      <b v-if="overflow.some(t => t.badge)" class="badge-dot" />
    </button>
  </nav>
  <div v-if="shown" class="sheet-veil" :style="{ zIndex: LAYER.sheet }" @click="open = false">
    <div ref="sheet" class="sheet" role="menu" tabindex="-1" @click.stop>
      <button v-for="t in overflow" :key="t.id" type="button" role="menuitem" class="sheet-item" :class="{ active: t.id === active }"
              :aria-current="t.id === active ? 'page' : undefined" @click="choose(t.id)">
        <OpIcon :name="t.icon" class="ico" />
        <span>{{ t.label }}</span>
        <b v-if="t.badge" class="badge-dot" :title="t.badge" :aria-label="t.badge" />
      </button>
    </div>
  </div>
</template>

<style scoped>
/* Sur PC, une barre en segments ; sur telephone, une barre fixe en bas de l'ecran (icone au-dessus du
   libelle). */
.op-tabs{display:flex;flex-wrap:nowrap;gap:4px;padding:5px;margin-top:16px;background:var(--surface);border:1px solid var(--border);border-radius:16px;overflow-x:auto;scrollbar-width:none}
.tab{position:relative;flex:1;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 12px;border:0;border-radius:11px;background:transparent;color:var(--muted);font-weight:550;font-size:.86rem;cursor:pointer;white-space:nowrap;transition:.14s}
.tab:hover{color:var(--text)}
.tab.active{background:var(--accent-weak);color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent-line)}
.short{display:none}
.more,.sheet-veil{display:none}
.badge-dot{position:absolute;top:3px;right:5px;width:8px;height:8px;border-radius:50%;background:var(--danger);box-shadow:0 0 0 2px var(--surface)}
@media (max-width:640px){
  .op-tabs{position:fixed;left:0;right:0;bottom:0;margin:0;gap:0;border-radius:20px 20px 0 0;border-width:1px 0 0;padding:6px 6px calc(8px + env(safe-area-inset-bottom));
    background:color-mix(in srgb,var(--surface) 88%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 -10px 30px rgba(0,0,0,.3)}
  .tab{flex:1 1 0;flex-direction:column;gap:4px;padding:8px 0 6px;font-size:.68rem;font-weight:600;letter-spacing:-.01em;min-width:0;border-radius:14px}
  .tab.active{background:transparent;box-shadow:none;color:var(--accent)}
  /* Le repere de l'onglet ouvert : un trait au-dessus de l'icone. */
  .tab.active::before{content:"";position:absolute;top:0;left:50%;width:22px;height:3px;border-radius:0 0 3px 3px;background:var(--accent);transform:translateX(-50%);box-shadow:0 0 10px var(--accent)}
  .tab .ico{width:1.75em!important;height:1.75em!important}
  .tab.active .ico{filter:drop-shadow(0 0 6px color-mix(in srgb,var(--accent) 55%,transparent))}
  .tab .lbl{max-width:100%;overflow:hidden;text-overflow:ellipsis}
  .tab .long{display:none}
  .tab .short{display:inline}
  /* Huit onglets sans bottomLimit : un peu plus serres, pour que les libelles tiennent avec une police large. */
  .op-tabs:has(.tab:nth-child(8)):not(:has(.more)){gap:2px;padding-left:2px;padding-right:2px}
  .op-tabs:has(.tab:nth-child(8)):not(:has(.more)) .tab{font-size:.56rem;letter-spacing:-.02em}
  .tab.extra{display:none}
  .more{display:flex}
  .dots{fill:currentColor}
  .badge-dot{top:5px;right:calc(50% - 18px)}

  /* Les couches (z-index) viennent de LAYER, posees sur les elements : elles sont aussi la priorite au clavier. */
  .sheet-veil{display:block;position:fixed;inset:0;background:color-mix(in srgb,var(--bg) 55%,transparent)}
  /* Le panneau ne depasse jamais le haut de l'ecran : au-dela, ses onglets defilent. */
  .sheet{outline:none;position:absolute;left:10px;right:10px;bottom:calc(78px + env(safe-area-inset-bottom));max-height:calc(100dvh - 78px - env(safe-area-inset-bottom) - 20px);overflow-y:auto;overscroll-behavior:contain;display:grid;align-content:start;gap:2px;padding:8px;border:1px solid var(--border);border-radius:18px;background:var(--surface);box-shadow:0 18px 40px rgba(0,0,0,.4)}
  .sheet-item{position:relative;display:flex;align-items:center;gap:12px;padding:12px 14px;border:0;border-radius:12px;background:none;color:var(--text);font:inherit;font-weight:550;text-align:left;cursor:pointer}
  .sheet-item .ico{width:1.4em!important;height:1.4em!important}
  .sheet-item.active{background:var(--accent-weak);color:var(--accent)}
  .sheet-item .badge-dot{position:static;margin-left:auto}
}
@media (max-width:380px){.op-tabs:not(:has(.more)) .tab{font-size:.55rem}}
</style>
