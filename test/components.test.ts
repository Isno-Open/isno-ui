// Les composants tels qu'une application les monte : ce qu'ils affichent, ce qu'ils emettent, et la forme qui ne
// depend pas du contenu.
import { describe, expect, it, vi, afterEach } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import { defineComponent, h, nextTick, vShow, withDirectives } from 'vue';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BUTTON, LAYER, THEME, TONE } from '#isno-ui/kinds';
import { ISNO_ICON, ISNO_ICON_SYMBOLS } from '#isno-ui/icons';
import { setUiTexts, uiTexts } from '#isno-ui/texts';
import { toast, toastState } from '#isno-ui/toast';
import IconSprite from '#isno-ui/components/IconSprite.vue';
import OpButton from '#isno-ui/components/OpButton.vue';
import OpBadge from '#isno-ui/components/OpBadge.vue';
import OpTabs from '#isno-ui/components/OpTabs.vue';
import OpSubtabs from '#isno-ui/components/OpSubtabs.vue';
import OpTable from '#isno-ui/components/OpTable.vue';
import OpTagBox from '#isno-ui/components/OpTagBox.vue';
import OpFileInput from '#isno-ui/components/OpFileInput.vue';
import OpToast from '#isno-ui/components/OpToast.vue';
import OpHeader from '#isno-ui/components/OpHeader.vue';
import OpPill from '#isno-ui/components/OpPill.vue';
import OpLogin from '#isno-ui/components/OpLogin.vue';
import OpSteps from '#isno-ui/components/OpSteps.vue';
import OpProgress from '#isno-ui/components/OpProgress.vue';
import SignalBars from '#isno-ui/components/SignalBars.vue';
import OpTile from '#isno-ui/components/OpTile.vue';
import OpScreen from '#isno-ui/components/OpScreen.vue';
import OpConfirm from '#isno-ui/components/OpConfirm.vue';
import { ask, askState } from '#isno-ui/ask';

/* Tout composant monte par un essai est demonte a sa fin : un conteneur reste monte par un essai qui echoue
   garderait le clavier, et ferait echouer les suivants a sa place. */
enableAutoUnmount(afterEach);

const FRENCH = { ...uiTexts };
afterEach(() => { setUiTexts(FRENCH); vi.useRealTimers(); });

describe('icones', () => {
  it('chaque icone commune est dessinee, et chaque dessin est nomme', () => {
    const drawn = [...ISNO_ICON_SYMBOLS.matchAll(/<symbol id="i-([a-z-]+)"/g)].map(m => m[1]).sort();
    expect(drawn).toEqual(Object.values(ISNO_ICON).sort());
  });
  it('IconSprite pose les icones communes puis celles de l\'application', () => {
    const w = mount(IconSprite, { props: { symbols: '<symbol id="i-app"></symbol>' } });
    const ids = w.findAll('symbol').map(s => s.attributes('id'));
    expect(ids).toContain(`i-${ISNO_ICON.ota}`);
    expect(ids.at(-1)).toBe('i-app');
  });
});

describe('actions et etats', () => {
  it('OpButton porte sa variante en classe, et son type', () => {
    const w = mount(OpButton, { props: { variant: BUTTON.primary, type: 'submit' }, slots: { default: 'OK' } });
    expect(w.classes()).toContain(BUTTON.primary);
    expect(w.attributes('type')).toBe('submit');
  });
  it('OpButton avec href : un lien vers un autre site, dans un nouvel onglet, avec la forme du bouton', () => {
    const w = mount(OpButton, { props: { variant: BUTTON.primary, href: 'https://example.org' }, slots: { default: 'Voir' } });
    expect(w.element.tagName).toBe('A');
    expect(w.attributes('target')).toBe('_blank');
    expect(w.attributes('rel')).toBe('noopener');
    expect(w.classes()).toEqual(mount(OpButton, { props: { variant: BUTTON.primary } }).classes());
  });
  it('OpButton avec href et disabled : le lien ne mene nulle part, et se montre desactive', () => {
    const w = mount(OpButton, { props: { href: 'https://example.org', disabled: true }, slots: { default: 'Voir' } });
    expect(w.element.tagName).toBe('A');
    expect(w.attributes('href')).toBeUndefined();
    expect(w.attributes('aria-disabled')).toBe('true');
    expect(w.classes()).toContain('disabled');
  });
  it('OpButton avec href et disabled : un clic n\'atteint pas le parent, comme sur un bouton desactive', async () => {
    let clicks = 0;
    const w = mount(OpButton, { props: { href: 'https://example.org', disabled: true }, attrs: { onClick: () => { clicks++; } } });
    await w.trigger('click');
    expect(clicks).toBe(0);
    await w.setProps({ disabled: false });
    await w.trigger('click');
    expect(clicks).toBe(1);
  });
  it('OpBadge porte son ton', () => {
    expect(mount(OpBadge, { props: { tone: TONE.danger } }).classes()).toContain(TONE.danger);
  });
  it('OpSteps marque les etapes faites et l\'etape en cours', () => {
    const w = mount(OpSteps, { props: { steps: ['a', 'b', 'c'], current: 1 } });
    const li = w.findAll('li');
    expect(li[0]?.classes()).toContain('done');
    expect(li[1]?.attributes('aria-current')).toBe('step');
  });
  it('OpProgress : une valeur, ou une barre qui defile', () => {
    expect(mount(OpProgress, { props: { value: 0.5 } }).attributes('aria-valuenow')).toBe('50');
    expect(mount(OpProgress).find('.bar').classes()).toContain('unknown');
  });
  it('SignalBars : quatre barres au-dessus de -60 dBm, une en dessous de -80', () => {
    expect(mount(SignalBars, { props: { rssi: -55 } }).find('.bars').classes()).toContain('n4');
    expect(mount(SignalBars, { props: { rssi: -90 } }).find('.bars').classes()).toContain('n1');
  });
});

describe('navigation', () => {
  const tabs = [{ id: 'a', label: 'Alpha', icon: ISNO_ICON.ota }, { id: 'b', label: 'Beta', short: 'B', icon: ISNO_ICON.system, badge: 'nouveau' }];
  it('OpTabs allume l\'onglet actif et emet celui qu\'on choisit', async () => {
    const w = mount(OpTabs, { props: { tabs, active: 'a' } });
    expect(w.findAll('button')[0]?.attributes('aria-current')).toBe('page');
    expect(w.find('.badge-dot').attributes('title')).toBe('nouveau');
    await w.findAll('button')[1]?.trigger('click');
    expect(w.emitted('choose')).toEqual([['b']]);
  });
  it('OpTabs sans bottomLimit : pas de bouton Plus', () => {
    expect(mount(OpTabs, { props: { tabs, active: 'a' } }).find('.more').exists()).toBe(false);
  });
  it('OpTabs bottomLimit : les onglets en trop passent dans le panneau Plus', async () => {
    const many = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id, label: id.toUpperCase(), icon: ISNO_ICON.ota }));
    const w = mount(OpTabs, { props: { tabs: many, active: 'f', bottomLimit: 4 } });
    expect(w.findAll('.tab.extra').map(b => b.text())).toEqual(['D', 'E', 'F']);
    const more = w.find('.more');
    expect(more.text()).toBe(uiTexts.more);
    expect(more.classes()).toContain('active');          // l'onglet ouvert est dans le panneau
    await more.trigger('click');
    expect(w.findAll('.sheet-item').map(b => b.text())).toEqual(['D', 'E', 'F']);
    await w.findAll('.sheet-item')[0]?.trigger('click');
    expect(w.emitted('choose')).toEqual([['d']]);
    expect(w.find('.sheet').exists()).toBe(false);       // le choix referme le panneau
  });
  it('OpTabs : le panneau Plus garde le clavier, Echap le ferme et rend le focus au bouton Plus', async () => {
    const many = ['a', 'b', 'c', 'd', 'e', 'f'].map(id => ({ id, label: id.toUpperCase(), icon: ISNO_ICON.ota }));
    const w = mount(OpTabs, { attachTo: document.body, props: { tabs: many, active: 'a', bottomLimit: 4 } });
    const more = w.find('.more').element as HTMLButtonElement;
    more.focus();
    await w.find('.more').trigger('click');
    await nextTick(); await nextTick();
    expect(w.find('.sheet-veil').attributes('style')).toContain(`z-index: ${LAYER.sheet}`);
    const items = w.findAll('.sheet-item').map(b => b.element);
    expect(document.activeElement).toBe(items[0]);
    const tab = (shiftKey = false): void => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true })); };
    tab(); expect(document.activeElement).toBe(items[1]);
    tab(); tab(); expect(document.activeElement).toBe(items[0]);   // du dernier, Tab revient au premier
    tab(true); expect(document.activeElement).toBe(items[2]);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick(); await nextTick();
    expect(w.find('.sheet').exists()).toBe(false);
    expect(document.activeElement).toBe(more);
    /* Panneau ferme : Tab n'est plus retenu. */
    const e = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    document.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(false);
    w.unmount();
  });
  it('OpSubtabs emet la section choisie', async () => {
    const w = mount(OpSubtabs, { props: { items: [{ id: 'x', label: 'X' }, { id: 'y', label: 'Y' }], active: 'x' } });
    await w.findAll('button')[1]?.trigger('click');
    expect(w.emitted('choose')).toEqual([['y']]);
  });
});

describe('donnees', () => {
  it('OpTable : les lignes, et le texte du tableau vide', () => {
    const columns = [{ key: 'n', label: 'N' }];
    expect(mount(OpTable, { props: { columns, rows: [{ n: 1 }, { n: 2 }] } }).findAll('tbody tr')).toHaveLength(2);
    expect(mount(OpTable, { props: { columns, rows: [] } }).find('.empty').text()).toBe(uiTexts.nothingToShow);
    expect(mount(OpTable, { props: { columns, rows: [], empty: 'Aucune trame.' } }).find('.empty').text()).toBe('Aucune trame.');
  });
  it('OpTagBox ajoute par Entree et retire par la croix', async () => {
    const w = mount(OpTagBox, { props: { tags: ['un'] } });
    await w.find('input').setValue('  deux ');
    await w.find('input').trigger('keydown', { key: 'Enter' });
    await w.find('.tag button').trigger('click');
    expect(w.emitted('add')).toEqual([['deux']]);
    expect(w.emitted('remove')).toEqual([['un']]);
  });
});

describe('cadre', () => {
  it('OpHeader : le meme cadre, seul le contenu change', () => {
    const shape = (title: string, tagline: string): string[] =>
      mount(OpHeader, { props: { title, tagline, theme: THEME.dark }, slots: { indicators: '<i>x</i>' } })
        .findAll('*').map(e => `${e.element.tagName}.${e.classes().join('.')}`);
    expect(shape('A', 'court')).toEqual(shape('Un nom de produit bien plus long', 'une ligne de description longue'));
  });
  it('OpHeader emet le changement de theme et la deconnexion', async () => {
    const w = mount(OpHeader, { props: { title: 'T', theme: THEME.dark, canLogout: true } });
    const [logout, theme] = w.findAll('.icon-btn');
    expect(theme?.attributes('title')).toBe(uiTexts.toLight);
    await logout?.trigger('click');
    await theme?.trigger('click');
    expect(w.emitted('logout')).toHaveLength(1);
    expect(w.emitted('toggle-theme')).toHaveLength(1);
  });
  it('OpPill : actif ou non', () => {
    expect(mount(OpPill, { props: { on: true } }).classes()).toContain('on');
    expect(mount(OpPill, { props: { on: false } }).classes()).toContain('off');
  });
  it('OpPill : l\'icone seulement si on la donne, le libelle a part', () => {
    expect(mount(OpPill, { props: { on: true }, slots: { default: 'Wi-Fi' } }).find('.pill-ico').exists()).toBe(false);
    const w = mount(OpPill, { props: { on: true }, slots: { default: 'Wi-Fi', icon: '<svg />' } });
    expect(w.find('.pill-ico svg').exists()).toBe(true);
    expect(w.find('.lbl').text()).toBe('Wi-Fi');
  });
  it('OpHeader compactIndicators : la classe compact sur les indicateurs', () => {
    const ind = (compactIndicators: boolean) => mount(OpHeader, { props: { title: 'T', theme: THEME.dark, compactIndicators } }).find('.indicators');
    expect(ind(true).classes()).toContain('compact');
    expect(ind(false).classes()).not.toContain('compact');
  });
  it('OpLogin : un mot de passe refuse se dit, un bon passe', async () => {
    const login = vi.fn(async (p: string) => p === 'bon');
    const w = mount(OpLogin, { props: { title: 'T', login } });
    await w.find('input').setValue('mauvais');
    await w.find('form').trigger('submit');
    await vi.waitFor(() => expect(w.find('[role="alert"]').exists()).toBe(true));
    expect(w.find('[role="alert"]').text()).toBe(uiTexts.wrongPassword);
    await w.find('input').setValue('bon');
    await w.find('form').trigger('submit');
    await vi.waitFor(() => expect(w.find('[role="alert"]').exists()).toBe(false));
    expect(login).toHaveBeenLastCalledWith('bon');
  });
});

describe('tuile, ecran plein et confirmation', () => {
  const EMBEDDED = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4=';
  it('OpTile affiche un logo embarque, et refuse une adresse a aller chercher', () => {
    expect(mount(OpTile, { props: { name: 'tasmota', logo: EMBEDDED } }).find('img').attributes('src')).toBe(EMBEDDED);
    const remote = mount(OpTile, { props: { name: 'tasmota', logo: 'https://ailleurs.example/logo.png' } });
    expect(remote.find('img').exists()).toBe(false);
    expect(remote.find('.logo.empty').text()).toBe('t');
  });
  it('OpTile garde la meme forme avec ou sans description, detail et etat', () => {
    const full = mount(OpTile, { props: { name: 'a', detail: '1.0', description: 'd' }, slots: { status: 's', actions: '<button>x</button>' } });
    const bare = mount(OpTile, { props: { name: 'a' } });
    for (const w of [full, bare]) { expect(w.element.tagName).toBe('LI'); expect(w.find('.top').exists()).toBe(true); expect(w.find('.bottom .actions').exists()).toBe(true); }
    expect(bare.find('.description').exists()).toBe(false);
    expect(full.find('.detail').text()).toBe('1.0');
  });
  it('OpScreen : le meme cadre avec ou sans signe d\'attente', () => {
    expect(mount(OpScreen, { props: { spinner: true }, slots: { default: 'x' } }).find('.spin').exists()).toBe(true);
    const plain = mount(OpScreen, { slots: { default: '<h2>Titre</h2>' } });
    expect(plain.find('.spin').exists()).toBe(false);
    expect(plain.find('.inner h2').text()).toBe('Titre');
  });
  it('ask pose la question dans la page, et rend la reponse', async () => {
    const w = mount(OpConfirm, { attachTo: document.body });
    expect(w.find('[role=dialog]').exists()).toBe(false);
    const answer = ask('Supprimer ?', 'Ce sera effacé.', 'Supprimer', true);
    await nextTick();
    expect(w.find('h2').text()).toBe('Supprimer ?');
    const buttons = w.findAll('button');
    expect(buttons[0]?.text()).toBe(uiTexts.cancel);
    expect(buttons[1]?.text()).toBe('Supprimer');
    expect(buttons[1]?.classes()).toContain(BUTTON.danger);
    await buttons[1]?.trigger('click');
    expect(await answer).toBe(true);
    expect(askState.question).toBeNull();
    w.unmount();
  });
  it('Echap refuse, depuis le bouton qui a pose la question, et le focus lui revient', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    const w = mount(OpConfirm, { attachTo: document.body });
    opener.focus();
    const answer = ask('Supprimer ?', '', 'Supprimer', true);
    await nextTick(); await nextTick();
    /* Le focus est entre dans la boite, sur « Annuler ». */
    expect(document.activeElement?.textContent).toBe(uiTexts.cancel);
    /* Echap part du document, comme quand le focus est ailleurs que dans la boite. */
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(await answer).toBe(false);
    await nextTick();
    expect(document.activeElement).toBe(opener);
    /* Question fermee : Echap ne repond plus a rien, et une nouvelle question n'herite pas de l'ancienne. */
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(askState.question).toBeNull();
    w.unmount(); opener.remove();
  });
  it('Tab et Maj+Tab restent dans la boite, et y ramenent un focus qui en est sorti', async () => {
    const behind = document.createElement('button');
    document.body.appendChild(behind);
    const w = mount(OpConfirm, { attachTo: document.body });
    const answer = ask('Supprimer ?', '', 'Supprimer', true);
    await nextTick(); await nextTick();
    const [cancel, yes] = w.findAll('button').map(b => b.element);
    const tab = (shiftKey = false): boolean => {
      const e = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
      document.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(document.activeElement).toBe(cancel);
    /* Du premier bouton au second : le tour se fait dans le module, pas par le navigateur. */
    expect(tab()).toBe(true);
    expect(document.activeElement).toBe(yes);
    /* Du dernier, Tab sortirait de la boite : il revient au premier. */
    expect(tab()).toBe(true);
    expect(document.activeElement).toBe(cancel);
    /* Du premier, Maj+Tab sortirait : il va au dernier. */
    expect(tab(true)).toBe(true);
    expect(document.activeElement).toBe(yes);
    /* Un focus parti derriere la boite y est ramene au premier Tab. */
    behind.focus();
    expect(tab()).toBe(true);
    expect(document.activeElement).toBe(cancel);
    askState.question?.answer(false);
    expect(await answer).toBe(false);
    w.unmount(); behind.remove();
  });
  it('une question posee avant le montage est prise au montage : focus, Echap, et rendu du focus', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const answer = ask('Mettre à jour ?', '', 'Mettre à jour');
    const w = mount(OpConfirm, { attachTo: document.body });
    await nextTick(); await nextTick();
    expect(w.find('h2').text()).toBe('Mettre à jour ?');
    expect(document.activeElement?.textContent).toBe(uiTexts.cancel);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(await answer).toBe(false);
    await nextTick();
    expect(document.activeElement).toBe(opener);
    w.unmount(); opener.remove();
  });
  it('demontee pendant qu\'une question attend, la boite rend le clavier et le focus', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const w = mount(OpConfirm, { attachTo: document.body });
    const answer = ask('Un ?', '', 'Oui');
    await nextTick(); await nextTick();
    w.unmount();
    expect(document.activeElement).toBe(opener);
    /* Plus personne n'ecoute : Echap ne repond pas a la question, qui attend toujours. */
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(askState.question).not.toBeNull();
    askState.question?.answer(false);
    expect(await answer).toBe(false);
    opener.remove();
  });
  const pressTab = (shiftKey = false): boolean => {
    const e = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
    document.dispatchEvent(e);
    return e.defaultPrevented;
  };
  it('OpScreen garde le clavier : Tab depuis un bouton de la page derriere revient dans l\'ecran', async () => {
    const behind = document.createElement('button');
    document.body.appendChild(behind);
    behind.focus();
    const w = mount(OpScreen, { attachTo: document.body, slots: { default: '<p>Le boîtier redémarre.</p><a href="#x">Adresse</a><button>Fermer</button>' } });
    await nextTick(); await nextTick();
    const [link, close] = [w.find('a').element, w.find('button').element];
    expect(document.activeElement).toBe(link);
    /* Un focus pose derriere (par un clic, par le code) est ramene AUSSITOT dans l'ecran, sans attendre Tab. */
    behind.focus();
    expect(document.activeElement).toBe(link);
    close.focus();
    expect(pressTab()).toBe(true);
    expect(document.activeElement).toBe(link);
    w.unmount();
    expect(document.activeElement).toBe(behind);
    /* Ecran ferme : Tab n'est plus retenu. */
    expect(pressTab()).toBe(false);
    behind.remove();
  });
  it('OpScreen sans rien d\'activable prend le focus lui-meme, et Tab ne mene nulle part', async () => {
    const behind = document.createElement('button');
    document.body.appendChild(behind);
    behind.focus();
    const w = mount(OpScreen, { attachTo: document.body, props: { spinner: true }, slots: { default: '<p>Le boîtier redémarre.</p>' } });
    await nextTick(); await nextTick();
    expect(document.activeElement).toBe(w.element);
    behind.focus();
    expect(pressTab()).toBe(true);
    expect(document.activeElement).toBe(w.element);
    w.unmount(); behind.remove();
  });
  it('dans un groupe desactive, le controle de la legende reste dans le tour', async () => {
    /* Un <fieldset disabled> rend ses controles inactifs, SAUF ceux de sa premiere <legend>. Ecarter tout ce qui
       a un fieldset desactive pour ancetre retirait ce controle-la du tour, alors qu'il est utilisable. */
    const w = mount(OpScreen, { attachTo: document.body, slots: { default:
      '<fieldset disabled><legend><input type="checkbox" id="in-legend"></legend></fieldset><button id="after">Fermer</button>' } });
    await nextTick(); await nextTick();
    const inLegend = w.find('#in-legend').element, after = w.find('#after').element;
    expect(document.activeElement).toBe(inLegend);
    expect(pressTab()).toBe(true);
    expect(document.activeElement).toBe(after);
    expect(pressTab()).toBe(true);
    expect(document.activeElement).toBe(inLegend);
  });
  it('un ecran plein cache (v-show) ne tient rien ; montre, il prend le clavier ; recache, il le rend', async () => {
    /* Le changement d'affichage est signale par un ResizeObserver : on le remplace par un faux, qu'on declenche
       a la main apres chaque bascule, comme le navigateur le ferait. */
    const notify: (() => void)[] = [];
    const watchedElements: Element[] = [];
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback: () => void) { notify.push(callback); }
      observe(el: Element): void { watchedElements.push(el); }
      unobserve(): void { /* rien a suivre ici */ }
      disconnect(): void { /* rien a suivre ici */ }
    });
    try {
      const behind = document.createElement('button');
      document.body.appendChild(behind);
      behind.focus();
      const Host = defineComponent({
        props: { shown: { type: Boolean, required: true } },
        setup: props => () => withDirectives(h(OpScreen, null, { default: () => h('button', 'Fermer') }), [[vShow, props.shown]]),
      });
      const w = mount(Host, { attachTo: document.body, props: { shown: false } });
      await nextTick(); await nextTick();
      const screen = w.findComponent(OpScreen).element, close = w.find('button').element;
      /* Monte mais cache : la page garde son clavier, Tab n'est pas retenu, et l'ecran est bien suivi. */
      expect(watchedElements).toContain(screen);
      expect(document.activeElement).toBe(behind);
      expect(pressTab()).toBe(false);
      /* Il se montre : il prend le clavier. */
      await w.setProps({ shown: true });
      notify.forEach(run => run());
      expect(document.activeElement).toBe(close);
      expect(pressTab()).toBe(true);
      /* Il se recache : il rend le focus a qui l'avait, et Tab est de nouveau libre. */
      await w.setProps({ shown: false });
      notify.forEach(run => run());
      expect(document.activeElement).toBe(behind);
      expect(pressTab()).toBe(false);
      /* Remontre une seconde fois : la cible de restitution est reprise a ce moment-la, pas gardee de la premiere. */
      const other = document.createElement('button');
      document.body.appendChild(other);
      other.focus();
      await w.setProps({ shown: true });
      notify.forEach(run => run());
      expect(document.activeElement).toBe(close);
      w.unmount();
      expect(document.activeElement).toBe(other);
      behind.remove(); other.remove();
    } finally { vi.unstubAllGlobals(); }
  });
  it('un ecran plein cache sans ResizeObserver ne retient pas Tab, et le reprend au premier appui une fois montre', async () => {
    vi.stubGlobal('ResizeObserver', undefined);
    try {
      const behind = document.createElement('button');
      document.body.appendChild(behind);
      behind.focus();
      const Host = defineComponent({
        props: { shown: { type: Boolean, required: true } },
        setup: props => () => withDirectives(h(OpScreen, null, { default: () => h('button', 'Fermer') }), [[vShow, props.shown]]),
      });
      const w = mount(Host, { attachTo: document.body, props: { shown: false } });
      await nextTick(); await nextTick();
      expect(pressTab()).toBe(false);
      await w.setProps({ shown: true });
      /* Personne ne l'a signale : c'est la touche qui relit ce qui est affiche. */
      expect(pressTab()).toBe(true);
      expect(document.activeElement).toBe(w.find('button').element);
      /* Et la cible de restitution a ete retenue a ce moment-la : le focus revient a qui l'avait. */
      w.unmount();
      expect(document.activeElement).toBe(behind);
      behind.remove();
    } finally { vi.unstubAllGlobals(); }
  });
  it('un candidat qui ne prend pas le focus, pour une raison non prevue, est saute : ni focus dehors, ni tour bloque', async () => {
    /* Des boutons « sourds » : leur focus() ne fait rien, et aucun filtre ne peut le deviner. Seule la
       verification de qui a le focus apres coup les ecarte. */
    const native = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = function (this: HTMLElement, ...args: Parameters<typeof native>): void {
      if (!this.hasAttribute('data-deaf')) native.apply(this, args);
    };
    try {
      const behind = document.createElement('button');
      document.body.appendChild(behind);
      behind.focus();
      const w = mount(OpScreen, { attachTo: document.body, slots: { default:
        '<button data-deaf id="deaf-first">sourd</button><button id="b">B</button><button data-deaf id="deaf-middle">sourd</button><button id="d">D</button><button data-deaf id="deaf-last">sourd</button>' } });
      await nextTick(); await nextTick();
      const b = w.find('#b').element, d = w.find('#d').element;
      /* Le focus entre sur le premier qui le PREND, pas sur le sourd en tete. */
      expect(document.activeElement).toBe(b);
      /* Tab saute le sourd du milieu, puis celui de queue et celui de tete. */
      expect(pressTab()).toBe(true);
      expect(document.activeElement).toBe(d);
      expect(pressTab()).toBe(true);
      expect(document.activeElement).toBe(b);
      expect(pressTab(true)).toBe(true);
      expect(document.activeElement).toBe(d);
      w.unmount(); behind.remove();
      /* Aucun candidat ne prend le focus : c'est le conteneur qui le recoit, jamais la page derriere. */
      const outside = document.createElement('button');
      document.body.appendChild(outside);
      outside.focus();
      const mute = mount(OpScreen, { attachTo: document.body, slots: { default: '<button data-deaf>sourd</button><button data-deaf>sourd</button>' } });
      await nextTick(); await nextTick();
      expect(document.activeElement).toBe(mute.element);
      expect(pressTab()).toBe(true);
      expect(document.activeElement).toBe(mute.element);
      mute.unmount(); outside.remove();
    } finally { HTMLElement.prototype.focus = native; }
  });
  it('ouverts dans la meme mise a jour, la confirmation tient le clavier quel que soit l\'ordre : elle est affichee devant', async () => {
    for (const confirmFirst of [true, false]) {
      const opener = document.createElement('button');
      document.body.appendChild(opener);
      opener.focus();
      const answer = ask('Sûr ?', '', 'Oui');
      const mountConfirm = () => mount(OpConfirm, { attachTo: document.body });
      const mountScreen = () => mount(OpScreen, { attachTo: document.body, slots: { default: '<button>Fermer</button>' } });
      const [confirm, screen] = confirmFirst ? [mountConfirm(), mountScreen()] : (() => { const sc = mountScreen(); return [mountConfirm(), sc] as const; })();
      await nextTick(); await nextTick();
      /* La couche de la confirmation est la plus haute : le focus est chez elle, pas dans l'ecran plein. */
      expect(document.activeElement?.textContent).toBe(uiTexts.cancel);
      const layerOf = (el: Element): number => (el instanceof HTMLElement ? Number(el.style.zIndex) : Number.NaN);
      expect(layerOf(confirm.find('.veil').element)).toBeGreaterThan(layerOf(screen.element));
      /* Un focus pose dans l'ecran plein, derriere, est ramene dans la confirmation. */
      const behind = screen.find('button').element;
      if (behind instanceof HTMLElement) behind.focus();
      expect(document.activeElement?.textContent).toBe(uiTexts.cancel);
      /* L'ecran plein se ferme : rien ne bouge, la confirmation est toujours devant. */
      screen.unmount();
      expect(document.activeElement?.textContent).toBe(uiTexts.cancel);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(await answer).toBe(false);
      await nextTick();
      expect(document.activeElement).toBe(opener);
      confirm.unmount(); opener.remove();
    }
  });
  it('a couche egale, le plus recent est devant : deux ecrans pleins, le second tient le clavier', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const first = mount(OpScreen, { attachTo: document.body, slots: { default: '<button>Premier</button>' } });
    await nextTick(); await nextTick();
    const second = mount(OpScreen, { attachTo: document.body, slots: { default: '<button>Second</button>' } });
    await nextTick(); await nextTick();
    expect(document.activeElement?.textContent).toBe('Second');
    /* Un focus pose dans le premier, derriere, est ramene dans le second. */
    const behind = first.find('button').element;
    if (behind instanceof HTMLElement) behind.focus();
    expect(document.activeElement?.textContent).toBe('Second');
    second.unmount();
    expect(document.activeElement?.textContent).toBe('Premier');
    first.unmount();
    expect(document.activeElement).toBe(opener);
    opener.remove();
  });
  it('un ecran plein qui s\'ouvre PENDANT une confirmation passe derriere elle : Echap refuse toujours', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const confirm = mount(OpConfirm, { attachTo: document.body });
    const answer = ask('Sûr ?', '', 'Oui');
    await nextTick(); await nextTick();
    const screen = mount(OpScreen, { attachTo: document.body, slots: { default: '<button>Fermer</button>' } });
    await nextTick(); await nextTick();
    expect(document.activeElement?.textContent).toBe(uiTexts.cancel);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(await answer).toBe(false);
    await nextTick();
    /* La question refusee, l'ecran plein reste : le focus est chez lui. */
    expect(document.activeElement).toBe(screen.find('button').element);
    screen.unmount();
    expect(document.activeElement).toBe(opener);
    confirm.unmount(); opener.remove();
  });
  it('la confirmation se ferme par-dessus un ecran plein ouvert en meme temps : le focus va dans l\'ecran', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const screen = mount(OpScreen, { attachTo: document.body, slots: { default: '<button>Fermer</button>' } });
    const confirm = mount(OpConfirm, { attachTo: document.body });
    const answer = ask('Sûr ?', '', 'Oui');
    await nextTick(); await nextTick();
    expect(document.activeElement?.textContent).toBe(uiTexts.cancel);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(await answer).toBe(false);
    await nextTick();
    /* L'ecran plein reste ouvert : le focus est chez lui, pas sur le bouton de la page. */
    expect(document.activeElement).toBe(screen.find('button').element);
    screen.unmount();
    expect(document.activeElement).toBe(opener);
    confirm.unmount(); opener.remove();
  });
  it('un conteneur monte hors de la page ne tient rien, et ne masque pas celui qui est affiche', async () => {
    const detached = mount(OpScreen, { slots: { default: '<button>hors page</button>' } });
    const shown = mount(OpScreen, { attachTo: document.body, slots: { default: '<button>Fermer</button>' } });
    const later = mount(OpScreen, { slots: { default: '<button>hors page aussi</button>' } });
    await nextTick(); await nextTick();
    const close = shown.find('button').element;
    expect(document.activeElement).toBe(close);
    expect(pressTab()).toBe(true);
    expect(document.activeElement).toBe(close);
    later.unmount(); detached.unmount(); shown.unmount();
  });
  it('un ecran plein qui disparait SOUS une confirmation lui laisse le focus, et lui transmet ou le rendre', async () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();
    const screen = mount(OpScreen, { attachTo: document.body, slots: { default: '<button>Fermer</button>' } });
    const confirm = mount(OpConfirm, { attachTo: document.body });
    await nextTick(); await nextTick();
    const answer = ask('Sûr ?', '', 'Oui');
    await nextTick(); await nextTick();
    const cancel = document.activeElement;
    expect(cancel?.textContent).toBe(uiTexts.cancel);
    /* Le redemarrage finit pendant que la question attend : l'ecran plein disparait. */
    screen.unmount();
    expect(document.activeElement).toBe(cancel);
    /* La confirmation tient toujours le clavier. */
    expect(pressTab(true)).toBe(true);
    expect(document.activeElement?.textContent).toBe('Oui');
    /* Refusee, elle rend le focus a l'element d'ORIGINE, pas a un bouton de l'ecran disparu. */
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(await answer).toBe(false);
    await nextTick();
    expect(document.activeElement).toBe(opener);
    expect(pressTab()).toBe(false);
    confirm.unmount(); opener.remove();
  });
  /* Les controles qui ne peuvent PAS recevoir le focus, places en tete, au milieu et en queue : chacun, s'il
     etait compte, deviendrait le premier ou le dernier du tour, ou y arreterait le focus. */
  const HIDDEN_CONTROLS = `
      <button id="hidden-first" hidden>cache</button>
      <button id="none-first" style="display:none">display none</button>
      <button id="skipped" tabindex="-1">hors du tour</button>
      <button id="off" disabled>inactif</button>
      <div inert><button id="inert">inerte</button></div>
      <details><summary id="summary">Détails</summary><button id="folded">replie</button></details>
      <button id="real">vrai</button>
      <details><summary id="last-summary">Autres</summary><button id="folded-last">replie en queue</button></details>
      <div hidden><button id="hidden-last">cache en queue</button></div>
      <div style="visibility:hidden"><button id="invisible-last">invisible en queue</button></div>
      <button id="none-last" style="display:none">display none en queue</button>`;
  async function expectOnlyRealControls(): Promise<void> {
    const behind = document.createElement('button');
    document.body.appendChild(behind);
    const w = mount(OpScreen, { attachTo: document.body, slots: { default: HIDDEN_CONTROLS } });
    await nextTick(); await nextTick();
    const el = (id: string): HTMLElement => { const found = w.find(`#${id}`).element; if (!(found instanceof HTMLElement)) throw new Error(id); return found; };
    const first = el('summary'), real = el('real'), last = el('last-summary');
    /* Le focus entre sur le premier controle REEL, pas sur un bouton cache en tete. */
    expect(document.activeElement).toBe(first);
    /* Du milieu, Tab passe au controle REEL suivant, en sautant ceux qui ne peuvent pas recevoir le focus. */
    real.focus();
    expect(pressTab()).toBe(true);
    expect(document.activeElement).toBe(last);
    expect(pressTab(true)).toBe(true);
    expect(document.activeElement).toBe(real);
    /* Le dernier du tour est le resume de la section repliee, pas le bouton qu'elle cache ni ceux d'apres. */
    last.focus();
    expect(pressTab()).toBe(true);
    expect(document.activeElement).toBe(first);
    expect(pressTab(true)).toBe(true);
    expect(document.activeElement).toBe(last);
    /* Un focus pose sur un controle hors du tour y est ramene. */
    behind.focus();
    expect(pressTab()).toBe(true);
    expect(document.activeElement).toBe(first);
    w.unmount(); behind.remove();
  }
  it('un controle cache, inerte, replie ou hors du tour n\'est pas candidat au focus', expectOnlyRealControls);
  it('meme regle sur un navigateur sans checkVisibility', async () => {
    const native = Object.getOwnPropertyDescriptor(Element.prototype, 'checkVisibility');
    Object.defineProperty(Element.prototype, 'checkVisibility', { configurable: true, value: undefined });
    try { await expectOnlyRealControls(); }
    finally { if (native) Object.defineProperty(Element.prototype, 'checkVisibility', native); else Reflect.deleteProperty(Element.prototype, 'checkVisibility'); }
  });
  it('une confirmation par-dessus un ecran plein : elle seule repond, puis rend la main a l\'ecran', async () => {
    const screen = mount(OpScreen, { attachTo: document.body, slots: { default: '<button>Fermer</button>' } });
    const confirm = mount(OpConfirm, { attachTo: document.body });
    await nextTick(); await nextTick();
    const close = screen.find('button').element;
    expect(document.activeElement).toBe(close);
    const answer = ask('Sûr ?', '', 'Oui');
    await nextTick(); await nextTick();
    expect(document.activeElement?.textContent).toBe(uiTexts.cancel);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(await answer).toBe(false);
    await nextTick();
    /* L'ecran plein reprend le clavier : Echap ne le ferme pas, Tab y reste. */
    expect(document.activeElement).toBe(close);
    expect(pressTab()).toBe(true);
    confirm.unmount(); screen.unmount();
  });
  it('la boite se borne a la hauteur de l\'ecran et defile', () => {
    const source = readFileSync(join(import.meta.dirname, '../src/components/OpConfirm.vue'), 'utf8');
    expect(source).toMatch(/\.veil\{[^}]*overflow:auto/);
    expect(source).toMatch(/\.box\{[^}]*max-height:calc\(100dvh[^}]*overflow:auto/);
  });
  it('ask : Annuler refuse, et une seconde question refuse la premiere', async () => {
    const w = mount(OpConfirm, { attachTo: document.body });
    const first = ask('Un ?', '', 'Oui');
    const second = ask('Deux ?', '', 'Oui');
    expect(await first).toBe(false);
    await nextTick();
    expect(w.find('h2').text()).toBe('Deux ?');
    expect(w.findAll('button')[1]?.classes()).toContain(BUTTON.primary);
    await w.findAll('button')[0]?.trigger('click');
    expect(await second).toBe(false);
    w.unmount();
  });
});

describe('textes', () => {
  it('setUiTexts traduit les composants deja montes', async () => {
    const w = mount(OpFileInput);
    expect(w.find('.button').text()).toBe(uiTexts.chooseFile);
    setUiTexts({ chooseFile: 'Choose a file', noFile: 'no file chosen' });
    await nextTick();
    expect(w.find('.button').text()).toBe('Choose a file');
    expect(w.find('.name').text()).toBe('no file chosen');
  });
});

describe('toast', () => {
  it('s\'affiche, puis s\'efface tout seul', async () => {
    vi.useFakeTimers();
    const w = mount(OpToast);
    toast('Enregistré');
    await nextTick();
    expect(w.classes()).toContain('visible');
    expect(w.text()).toBe('Enregistré');
    vi.runAllTimers();
    await nextTick();
    expect(toastState.text).toBeNull();
    expect(w.classes()).not.toContain('visible');
  });
});
