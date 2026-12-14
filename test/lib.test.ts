// La couche HTTP et la comparaison de versions, sans boitier : fetch est remplace.
import { describe, expect, it, vi, afterEach } from 'vitest';
import { HTTP_FAILURE, HTTP_UNAUTHORIZED, json, poll, postWithReason, requireOk, whenUnauthorized } from '@isno-ui/lib/http';
import { isNewer, withoutV } from '@isno-ui/lib/versions';
import type { IconName } from '@isno-ui/icons';

const reply = (status: number, body: string): Response => new Response(body, { status });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('http', () => {
  it('un 401 previent l\'application et rejette', async () => {
    const seen = vi.fn();
    whenUnauthorized(seen);
    vi.stubGlobal('fetch', vi.fn(async () => reply(HTTP_UNAUTHORIZED, '')));
    await expect(json('/api/x')).rejects.toBe(HTTP_UNAUTHORIZED);
    expect(seen).toHaveBeenCalledOnce();
  });
  it('un corps vide vaut {}, une erreur HTTP rejette son code', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => reply(200, '')));
    await expect(json('/api/x')).resolves.toEqual({});
    vi.stubGlobal('fetch', vi.fn(async () => reply(500, '')));
    await expect(json('/api/x')).rejects.toBe(500);
  });
  it('un refus metier rejette sa raison, ou HTTP_FAILURE.refused', async () => {
    await expect(requireOk(Promise.resolve({ ok: 0, err: 'plein' }))).rejects.toBe('plein');
    await expect(requireOk(Promise.resolve({ ok: 0 }))).rejects.toBe(HTTP_FAILURE.refused);
    vi.stubGlobal('fetch', vi.fn(async () => reply(400, '{"ok":0,"err":"band"}')));
    await expect(postWithReason('/api/x', {})).rejects.toBe('band');
  });
  it('poll rend la reponse attendue, ou HTTP_FAILURE.timeout', async () => {
    vi.useFakeTimers();
    let n = 0;
    vi.stubGlobal('fetch', vi.fn(async () => reply(200, JSON.stringify({ n: ++n }))));
    const found = poll<{ n: number }>('/api/x', d => d.n === 3, 5, 10);
    await vi.runAllTimersAsync();
    await expect(found).resolves.toEqual({ n: 3 });
    const never = poll<{ n: number }>('/api/x', () => false, 2, 10);
    const caught = never.catch(e => e);
    await vi.runAllTimersAsync();
    expect(await caught).toBe(HTTP_FAILURE.timeout);
  });
});

describe('versions', () => {
  it('compare numeriquement, une version de test avant la publiee', () => {
    expect(isNewer('0.2.12', '0.2.11')).toBe(true);
    expect(isNewer('v0.10.0', '0.9.9')).toBe(true);
    expect(isNewer('0.2.12', '0.2.12-test9')).toBe(true);
    expect(isNewer('0.2.12-test9', '0.2.12')).toBe(false);
    expect(isNewer('0.2.12-a', '0.2.12-b')).toBe(false);
    expect(withoutV('v1.2')).toBe('1.2');
  });
});

describe('types', () => {
  it('un nom d\'icone absent du registre est refuse a la compilation (vue-tsc)', () => {
    const known: IconName = 'ota';
    // @ts-expect-error : aucune icone « shutter » dans isno-ui ni dans la page d'exemple
    const unknown: IconName = 'shutter';
    expect([known, unknown]).toHaveLength(2);
  });
});
