<script setup lang="ts">
// Les dessins des icones, poses une seule fois dans la page ; OpIcon les reprend par <use>. Les icones communes
// (icons.ts), puis celles de l'application (symbols : ses <symbol id="i-<nom>">).
import { ISNO_ICON_SYMBOLS } from '../icons';
withDefaults(defineProps<{ symbols?: string }>(), { symbols: '' });
</script>

<template>
  <svg class="sprite" aria-hidden="true" v-html="ISNO_ICON_SYMBOLS + symbols" />
</template>

<style scoped>
.sprite{position:absolute;width:0;height:0;overflow:hidden}
</style>
