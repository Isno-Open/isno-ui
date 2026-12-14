/// <reference types="node" />
// Les modules sans composant se chargent sous Node nu, par les memes imports #isno-ui qu'une application : un
// script de construction (generateur, verification) peut lire les valeurs du domaine qui les reprennent. Lance par
// npm test, hors de vitest (qui passe par Vite et ne prouverait rien sur Node).
//
// icons.ts n'en fait pas partie : ses dessins viennent par « ?raw », que seul Vite comprend.
import assert from 'node:assert/strict';
import { BUTTON, THEME, TONE } from '#isno-ui/kinds';
import { HTTP_FAILURE, HTTP_UNAUTHORIZED } from '#isno-ui/lib/http';
import { isNewer } from '#isno-ui/lib/versions';
import { uiTexts } from '#isno-ui/texts';
import { toast, toastState } from '#isno-ui/toast';

assert.equal(TONE.ok, 'ok');
assert.equal(BUTTON.primary, 'primary');
assert.equal(THEME.dark, 'dark');
assert.equal(HTTP_UNAUTHORIZED, 401);
assert.equal(HTTP_FAILURE.timeout, 'timeout');
assert.equal(isNewer('0.2.12', '0.2.11'), true);
assert.equal(typeof uiTexts.connect, 'string');
toast('essai');
assert.equal(toastState.text, 'essai');
console.log('node-imports : modules sans composant charges sous Node nu');
process.exit(0);   // le minuteur du toast ne retient pas le processus
