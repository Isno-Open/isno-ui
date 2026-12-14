<script setup lang="ts">
// Chaque composant d'isno-ui, monte comme dans une application : cadre, en-tete, onglets, sections, puis une carte
// par famille (actions, champs, etats, donnees).
import { ref } from 'vue';
import { BUTTON, THEME, TONE, type Theme } from '#isno-ui/kinds';
import type { SubtabItem, TabItem } from '#isno-ui/nav';
import { toast } from '#isno-ui/toast';
import { ICON, DEMO_SYMBOLS } from './icons';
import IconSprite from '#isno-ui/components/IconSprite.vue';
import OpHeader from '#isno-ui/components/OpHeader.vue';
import OpPill from '#isno-ui/components/OpPill.vue';
import OpLogin from '#isno-ui/components/OpLogin.vue';
import OpNotice from '#isno-ui/components/OpNotice.vue';
import OpTabs from '#isno-ui/components/OpTabs.vue';
import OpSubtabs from '#isno-ui/components/OpSubtabs.vue';
import OpCard from '#isno-ui/components/OpCard.vue';
import OpButton from '#isno-ui/components/OpButton.vue';
import OpChip from '#isno-ui/components/OpChip.vue';
import OpBadge from '#isno-ui/components/OpBadge.vue';
import OpStatline from '#isno-ui/components/OpStatline.vue';
import OpField from '#isno-ui/components/OpField.vue';
import OpSelect from '#isno-ui/components/OpSelect.vue';
import OpSwitch from '#isno-ui/components/OpSwitch.vue';
import OpFileInput from '#isno-ui/components/OpFileInput.vue';
import OpTagBox from '#isno-ui/components/OpTagBox.vue';
import OpDetails from '#isno-ui/components/OpDetails.vue';
import OpSteps from '#isno-ui/components/OpSteps.vue';
import OpProgress from '#isno-ui/components/OpProgress.vue';
import OpTable from '#isno-ui/components/OpTable.vue';
import OpToast from '#isno-ui/components/OpToast.vue';
import OpIcon from '#isno-ui/components/OpIcon.vue';
import SignalBars from '#isno-ui/components/SignalBars.vue';
import OpTile from '#isno-ui/components/OpTile.vue';
import OpScreen from '#isno-ui/components/OpScreen.vue';
import OpConfirm from '#isno-ui/components/OpConfirm.vue';
import { ask } from '#isno-ui/ask';

const PAGE = { components: 'components', login: 'login', ota: 'ota' } as const;
type PageId = (typeof PAGE)[keyof typeof PAGE];
const SECTION = { actions: 'actions', fields: 'fields', data: 'data' } as const;
type SectionId = (typeof SECTION)[keyof typeof SECTION];

const tabs: TabItem<PageId>[] = [
  { id: PAGE.components, label: 'Composants', short: 'Compos.', icon: ICON.stove },
  { id: PAGE.login, label: 'Connexion', icon: ICON.system },
  { id: PAGE.ota, label: 'OTA', icon: ICON.ota, badge: 'Mise à jour disponible' },
];
const sections: SubtabItem<SectionId>[] = [
  { id: SECTION.actions, label: 'Actions et états' }, { id: SECTION.fields, label: 'Champs' }, { id: SECTION.data, label: 'Données' },
];
const page = ref<PageId>(PAGE.components);
const section = ref<SectionId>(SECTION.actions);
const theme = ref<Theme>(THEME.dark);
function toggleTheme(): void {
  theme.value = theme.value === THEME.dark ? THEME.light : THEME.dark;
  document.documentElement.dataset.theme = theme.value;
}

const name = ref('Salon');
const mode = ref<string | number>('auto');
const enabled = ref(true);
const tags = ref(['192.168.1.20', 'poele.local']);
const chosen = ref(true);
const suspended = ref(false);
/* Une tuile : un logo embarque (ici un carre dessine), jamais une adresse a aller chercher. */
const TILE_LOGO = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Crect x=%276%27 y=%276%27 width=%2720%27 height=%2720%27 rx=%275%27 fill=%27%231C9BF0%27/%3E%3C/svg%3E';
async function removeTile(): Promise<void> {
  if (await ask('Supprimer ce firmware ?', 'Il sera effacé de la carte.', 'Supprimer', true)) toast('Supprimé');
}
const rows = [
  { at: '12:00:01', rssi: -58, text: 'Allumage' },
  { at: '12:00:04', rssi: -77, text: 'Puissance 3' },
];
const columns = [{ key: 'at', label: 'Heure', mono: true }, { key: 'rssi', label: 'Signal', right: true }, { key: 'text', label: 'Trame' }];
/* La verification du mot de passe, ici sans boitier : tout sauf « faux » ouvre la page. */
async function login(pass: string): Promise<boolean> {
  const ok = pass !== 'faux';
  if (ok) page.value = PAGE.components;
  return ok;
}
</script>

<template>
  <IconSprite :symbols="DEMO_SYMBOLS" />
  <OpLogin v-if="page === PAGE.login" title="Exemple" :login="login"
           note="N'importe quel mot de passe, sauf « faux ».">
    <template #logo><svg viewBox="0 0 32 32"><use href="#i-stove" /></svg></template>
  </OpLogin>
  <div v-else class="page">
    <OpHeader title="Exemple" tagline="Composants isno-ui" :theme="theme" can-logout @toggle-theme="toggleTheme" @logout="page = PAGE.login">
      <template #logo><svg viewBox="0 0 32 32"><use href="#i-stove" /></svg></template>
      <template #indicators><OpPill :on="true">Wi-Fi</OpPill><OpPill :on="false">MQTT</OpPill></template>
    </OpHeader>
    <OpNotice>Bandeau d'alerte : boîtier injoignable, nouvelle tentative toutes les 3 s.</OpNotice>
    <OpTabs :tabs="tabs" :active="page" @choose="id => page = id" />
    <main class="content">
      <OpSubtabs :items="sections" :active="section" @choose="id => section = id" />
      <div v-if="section === SECTION.actions" class="grid two">
        <OpCard title="Boutons et puces" sub="OpButton, OpChip, OpBadge">
          <div class="grid">
          <div class="row">
            <OpButton :variant="BUTTON.primary" :icon="ICON.ota" @click="toast('Enregistré')">Principal</OpButton>
            <OpButton>Normal</OpButton><OpButton :variant="BUTTON.ghost">Discret</OpButton>
            <OpButton :variant="BUTTON.danger" small>Danger</OpButton>
          </div>
          <div class="row"><OpChip :on="chosen" @click="chosen = !chosen">Choisie</OpChip><OpChip add>Ajouter</OpChip></div>
          <div class="row"><OpButton @click="suspended = true">Écran plein (OpScreen)</OpButton><OpButton :variant="BUTTON.danger" @click="removeTile">Confirmer (OpConfirm)</OpButton></div>
          <div class="row">
            <OpBadge>neutre</OpBadge><OpBadge :tone="TONE.accent">accent</OpBadge><OpBadge :tone="TONE.ok">ok</OpBadge>
            <OpBadge :tone="TONE.warning">attention</OpBadge><OpBadge :tone="TONE.danger">danger</OpBadge>
          </div>
          </div>
        </OpCard>
        <OpCard title="Tuiles" sub="OpTile, dans une liste op-tiles">
          <ul class="op-tiles">
            <OpTile name="firmware-a" detail="1.9.1" description="Avec un logo embarqué, une description et deux actions." :logo="TILE_LOGO">
              <template #progress><OpProgress :value="0.6" label="Installation" /></template>
              <template #actions><OpButton :variant="BUTTON.primary">Lancer</OpButton><OpButton :variant="BUTTON.danger" @click="removeTile">Supprimer</OpButton></template>
            </OpTile>
            <OpTile name="firmware-b" detail="0.2.21">
              <template #status>Emplacement 1 <OpBadge :tone="TONE.ok">essai réussi</OpBadge></template>
              <template #actions><OpButton :variant="BUTTON.primary">Installer</OpButton></template>
            </OpTile>
          </ul>
        </OpCard>
        <OpCard title="États" sub="OpStatline, OpProgress, OpSteps, SignalBars">
          <div class="grid">
            <OpStatline>Connecté au Wi-Fi.</OpStatline>
            <OpStatline :tone="TONE.warning">Version en essai.</OpStatline>
            <OpStatline :tone="TONE.danger">Radio absente.</OpStatline>
            <OpProgress :value="0.42" label="Téléchargement" />
            <OpProgress label="Attente" />
            <OpSteps :steps="['Choisir', 'Capturer', 'Vérifier']" :current="1" />
            <div class="row"><SignalBars :rssi="-58" /><SignalBars :rssi="-82" /><OpIcon :name="ICON.cloud" /></div>
          </div>
        </OpCard>
      </div>
      <OpCard v-else-if="section === SECTION.fields" title="Champs" sub="OpField, OpSelect, OpSwitch, OpFileInput, OpTagBox, OpDetails">
        <div class="grid">
        <div class="grid two">
          <OpField label="Nom" control="demo-name" hint="Donne son adresse .local."><input id="demo-name" v-model="name" class="op-input"></OpField>
          <OpField label="Mode" control="demo-mode">
            <OpSelect id="demo-mode" v-model="mode" :options="[{ value: 'auto', label: 'Automatique' }, { value: 'manual', label: 'Manuel' }]" />
          </OpField>
          <OpField label="Fichier"><OpFileInput accept=".bin" /></OpField>
          <OpField label="Adresses permises"><OpTagBox :tags="tags" mono placeholder="ajouter…" @add="t => tags.push(t)" @remove="t => tags = tags.filter(x => x !== t)" /></OpField>
        </div>
        <OpSwitch v-model="enabled">Vérification automatique</OpSwitch>
        <OpDetails title="Réglages avancés" :icon="ICON.system"><p class="hint">Contenu replié.</p></OpDetails>
        </div>
      </OpCard>
      <OpCard v-else title="Données" sub="OpTable">
        <div class="grid">
        <OpTable :columns="columns" :rows="rows" height="240px">
          <template #cell-rssi="{ row }"><SignalBars :rssi="row.rssi" /></template>
        </OpTable>
        <OpTable :columns="columns" :rows="[]" />
        </div>
      </OpCard>
    </main>
  </div>
  <OpToast />
  <OpScreen v-if="suspended" spinner>
    <h2>Démarrage en cours…</h2>
    <p>Le boîtier redémarre. Cette page reviendra seule.</p>
    <p><OpButton @click="suspended = false">Fermer l'exemple</OpButton></p>
  </OpScreen>
  <OpConfirm />
</template>
