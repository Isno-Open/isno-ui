# isno-ui

Les composants communs aux interfaces web embarquées ISNO : la charte (couleurs, rayons, espacements, thèmes
sombre et clair), le cadre (en-tête, onglets, sections, bandeaux, message bref, écran de connexion) et les
éléments de formulaire et d'état, en Vue 3 et TypeScript strict.

**Ce dépôt est le propriétaire de ces composants.** Ils ne se recopient pas dans un autre dépôt : une
interface qui en a besoin consomme `isno-ui` en sous-module git, et une correction se fait ici, une fois,
pour tous. Deux copies d'un même composant ne restent jamais identiques, et rien ne le signale.

## Qui le consomme

| Dépôt | Chemin du sous-module | Depuis |
|---|---|---|
| [OpenProfalux](https://github.com/Isno-Open/OpenProfalux) | `ui/shared` | décembre 2026 |
| [OpenXtraflame](https://github.com/Isno-Open/OpenXtraflame) | à venir | |

Les composants viennent de l'interface d'OpenProfalux (port Vue 3 de novembre 2026), dont ils ont été
détachés tels quels : même rendu, mêmes classes.

## Ce qu'il contient

- `src/styles/tokens.css` : la charte, en variables CSS. Les composants ne lisent que ces variables.
  `src/styles/base.css` : mise en page commune (`.page`, `main.content`, `.grid`, `.row`) et champs
  (`.op-input`).
- `src/components/` :
  - cadre : `OpHeader` (logo, nom, indicateurs `OpPill`, déconnexion, thème), `OpTabs` (barre d'onglets,
    en bas de l'écran sur téléphone), `OpSubtabs`, `OpNotice` (bandeau d'alerte), `OpToast`, `OpLogin`
    (écran de connexion), `IconSprite` et `OpIcon` ;
  - actions et états : `OpButton`, `OpChip`, `OpBadge`, `OpStatline`, `OpProgress` (jauge), `OpSteps`,
    `SignalBars` ;
  - champs : `OpField`, `OpSelect`, `OpSwitch`, `OpFileInput`, `OpTagBox`, `OpDetails` ;
  - données : `OpCard`, `OpTable`.
- `src/kinds.ts` : les valeurs partagées avec l'application (`TONE`, `BUTTON`, `THEME`), à nommer plutôt
  qu'à écrire en texte.
- `src/icons.ts` et `src/assets/icons.svg.txt` : les icônes communes (Réseau, OTA, Système, Support,
  À propos, Cloud, Programmations) et le registre des noms.
- `src/nav.ts` : ce que reçoivent les onglets et les sections (`TabItem`, `SubtabItem`).
- `src/toast.ts` : le message bref (`toast('Enregistré')`).
- `src/texts.ts` : les textes que les composants écrivent eux-mêmes, en français par défaut, remplaçables
  par `setUiTexts` pour une interface traduite.
- `src/lib/http.ts` : les appels au boîtier (`json`, `post`, `postWithReason`, `requireOk`, `poll`), avec
  le signal d'une session expirée (`whenUnauthorized`). `src/lib/versions.ts` : comparaison de versions du
  firmware.

Ce qui est propre à un produit (ses écrans, son API, son logo, ses icônes métier) reste dans son dépôt.

## Règles

- **Un composant : seul le contenu varie.** Le cadre, l'en-tête, la disposition et les styles sont les
  mêmes partout ; une application ne passe que des données (propriétés) et du contenu (fentes). Pas de règle
  de style qui change la forme selon le contenu : `test/components.test.ts` le vérifie pour l'en-tête.
- TypeScript `strict` avec `noUncheckedIndexedAccess`, `lang="ts"` partout, `satisfies` plutôt que `as`.
- Identifiants et classes en anglais, commentaires et textes affichés en français.
- Aucune boîte du navigateur (`alert`, `confirm`, `prompt`), aucune police téléchargée (le boîtier peut
  être hors ligne), aucun import qui remonte vers l'application : `test/rules.test.ts`.

## Consommer isno-ui

```bash
git submodule add https://github.com/Isno-Open/isno-ui.git ui/shared
```

L'application compile les sources elle-même : pas de paquet publié, pas de version de Vue en double.

```ts
// vite.config.ts
resolve: {
  alias: { '@isno-ui': fileURLToPath(new URL('./shared/src', import.meta.url)) },
  dedupe: ['vue'],
},
```

```jsonc
// tsconfig.json
"paths": { "@isno-ui/*": ["./shared/src/*"] }
```

```ts
// main.ts
import '@isno-ui/styles/tokens.css';
import '@isno-ui/styles/base.css';
// un composant
import OpCard from '@isno-ui/components/OpCard.vue';
```

Une application ajoute ses icônes à celles d'isno-ui : ses symboles passent à `IconSprite`, et ses noms
entrent au registre, pour que le compilateur refuse un nom qui n'est dessiné nulle part.

```ts
import { ISNO_ICON } from '@isno-ui/icons';
const APP_ICON = { stove: 'stove' } as const;
declare module '@isno-ui/icons' {
  interface IconRegistry extends Record<(typeof APP_ICON)[keyof typeof APP_ICON], true> {}
}
export const ICON = { ...ISNO_ICON, ...APP_ICON } as const;
```

Le sous-module est figé sur un commit : mettre à jour isno-ui dans une application, c'est
`git -C ui/shared pull` puis commiter le nouveau pointeur, et la CI de l'application vérifie le tout.

## Travailler sur isno-ui

```bash
npm ci
npm run dev         # la page d'exemple (demo/) : chaque composant, sombre et clair
npm run typecheck   # vue-tsc
npm test            # vitest
```

`typescript` est installé sous l'alias `@typescript/typescript6` : vue-tsc a besoin de l'API JavaScript de
TypeScript, que TypeScript 7 n'a plus. C'est le montage que vue-tsc prévoit pour ce cas.

## Licence

MIT, comme OpenProfalux. Voir `LICENSE`.
