// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { CTF_CHALLENGES } from '@/data/ctf';
import { ALL_PRACTICE_IDS } from '@/data/practice';
import { checkChallengeFlag, loadHints, saveHintCount, verifyCtfFlag } from './ctf';
import { memoryKV } from './storage';

describe('CTF: ma’lumot yaxlitligi', () => {
  it('ID va tuzlar noyob, xesh formati to‘g‘ri, har vazifa amaliyot ro‘yxatida', () => {
    expect(new Set(CTF_CHALLENGES.map((c) => c.id)).size).toBe(CTF_CHALLENGES.length);
    expect(new Set(CTF_CHALLENGES.map((c) => c.flagSalt)).size).toBe(CTF_CHALLENGES.length);
    for (const c of CTF_CHALLENGES) {
      expect(c.flagSalt.length, c.id).toBeGreaterThanOrEqual(8);
      expect(c.flagSha256, c.id).toMatch(/^[a-f0-9]{64}$/);
      expect(c.hints.length, c.id).toBeGreaterThan(0);
      expect(ALL_PRACTICE_IDS.has(`ctf-${c.id}`), c.id).toBe(true);
    }
  });
});

describe('CTF: bayroq tekshiruvi (Web Crypto)', () => {
  const salt = 'salt2026x';
  it('to‘g‘ri, noto‘g‘ri va ortiqcha bo‘shliqli kiritish', async () => {
    const real = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:FLAG{test}`));
    const hex = Array.from(new Uint8Array(real), (b) => b.toString(16).padStart(2, '0')).join('');
    expect(await verifyCtfFlag('FLAG{test}', salt, hex)).toBe(true);
    expect(await verifyCtfFlag('  FLAG{test}\n', salt, hex)).toBe(true);
    expect(await verifyCtfFlag('FLAG{Test}', salt, hex)).toBe(false);
    expect(await verifyCtfFlag('FLAG{test}', 'boshqa-tuz', hex)).toBe(false);
    expect(await verifyCtfFlag('FLAG{test}', salt, hex.toUpperCase())).toBe(true);
  });
  it('har bir vazifa uchun xato bayroq rad etiladi', async () => {
    for (const c of CTF_CHALLENGES) expect(await checkChallengeFlag(c, 'FLAG{noto‘g‘ri}'), c.id).toBe(false);
  });
});

describe('CTF: maslahatlar saqlanishi', () => {
  it('eng ko‘p ochilgan son saqlanadi, buzilgan ma’lumot e’tiborga olinmaydi', () => {
    const kv = memoryKV();
    const id = CTF_CHALLENGES[0]?.id ?? '';
    saveHintCount(kv, id, 2);
    saveHintCount(kv, id, 1);
    expect(loadHints(kv)[id]).toBe(2);
    kv.set('enc:ctf-hints', '{{{');
    expect(loadHints(kv)).toEqual({});
    kv.set('enc:ctf-hints', JSON.stringify({ [id]: -3, yoq: 5 }));
    expect(loadHints(kv)).toEqual({});
  });
});
