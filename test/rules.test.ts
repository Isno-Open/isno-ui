/// <reference types="node" />
// Les regles des interfaces ISNO qui se verifient sur le texte des sources.
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SRC = join(import.meta.dirname, '../src');
const sources = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  (e.isDirectory() ? sources(join(dir, e.name)) : /\.(ts|vue|css)$/.test(e.name) ? [join(dir, e.name)] : []));

describe('regles', () => {
  it('aucune boite du navigateur (alert, confirm, prompt) : on confirme dans la page', () => {
    const offending = sources(SRC).filter(f => /(^|[^\w.])(window\.)?(alert|confirm|prompt)\s*\(/m.test(readFileSync(f, 'utf8')));
    expect(offending).toEqual([]);
  });
  it('aucune police telechargee : le boitier peut etre hors ligne', () => {
    const offending = sources(SRC).filter(f => /@import\s+url|@font-face|fonts\.googleapis/.test(readFileSync(f, 'utf8')));
    expect(offending).toEqual([]);
  });
  it('un composant qui tient le clavier ne fixe pas sa couche lui-meme : elle vient de LAYER', () => {
    /* La couche decide a la fois de ce qui est affiche devant et de qui tient le focus. Un z-index ecrit dans
       le style d'un de ces composants pourrait contredire LAYER sans que rien ne casse. */
    const holders = sources(SRC).filter(f => /useFocusScope\(/.test(readFileSync(f, 'utf8')) && f.endsWith('.vue'));
    expect(holders.length).toBeGreaterThan(0);
    expect(holders.filter(f => /z-index\s*:/.test(readFileSync(f, 'utf8')))).toEqual([]);
    for (const f of holders) expect(readFileSync(f, 'utf8')).toMatch(/zIndex: LAYER\.\w+/);
  });
  it('aucun composant ne remonte vers l\'application qui le consomme', () => {
    const offending = sources(SRC).filter(f => /from '(\.\.\/){2,}/.test(readFileSync(f, 'utf8')));
    expect(offending).toEqual([]);
  });
});
