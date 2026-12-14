<script setup lang="ts">
// Ecran de connexion : il masque l'application tant que la session n'est pas ouverte. L'application fournit son
// logo (fente logo), son nom et la fonction qui verifie le mot de passe aupres du boitier.
import { ref, onMounted } from 'vue';
import { BUTTON } from '../kinds';
import { uiTexts } from '../texts';
import OpButton from './OpButton.vue';

const props = withDefaults(defineProps<{
  title: string;
  login: (pass: string) => Promise<boolean>;
  note?: string;             // une ligne sous le bouton (fausses donnees...)
}>(), { note: '' });

const pass = ref(''), error = ref(false), waiting = ref(false), field = ref<HTMLInputElement | null>(null);
onMounted(() => field.value?.focus());
async function submit(): Promise<void> {
  error.value = false; waiting.value = true;
  const ok = await props.login(pass.value);
  waiting.value = false;
  if (!ok) { error.value = true; field.value?.select(); }
}
</script>

<template>
  <div class="screen">
    <form class="card" autocomplete="on" @submit.prevent="submit">
      <div class="mark"><slot name="logo" /></div>
      <h1>{{ title }}</h1>
      <p class="help">{{ uiTexts.loginHelp }}</p>
      <input ref="field" v-model="pass" type="password" autocomplete="current-password" :placeholder="uiTexts.password"
             :aria-label="uiTexts.password" required>
      <p v-if="error" class="err" role="alert">{{ uiTexts.wrongPassword }}</p>
      <OpButton type="submit" :variant="BUTTON.primary" wide :disabled="waiting">{{ waiting ? uiTexts.connecting : uiTexts.connect }}</OpButton>
      <p v-if="note" class="note">{{ note }}</p>
    </form>
  </div>
</template>

<style scoped>
.screen{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--bg)}
.card{width:min(340px,100%);display:grid;justify-items:center;gap:14px;text-align:center;background:var(--surface);background-image:var(--surface-grad);border:1px solid var(--border);border-radius:var(--radius);padding:36px 28px;box-shadow:var(--shadow)}
.mark{display:flex}
.mark :slotted(svg){width:49px;height:49px}
h1{font-size:1.25rem}
.help{margin:-6px 0 4px;color:var(--muted);font-size:.86rem}
input{width:100%;text-align:center;padding:10px 12px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text);font:inherit}
input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-weak)}
.err{margin:0;color:var(--danger);font-size:.86rem}
.note{margin:2px 0 0;font-size:.72rem;color:var(--muted)}
</style>
