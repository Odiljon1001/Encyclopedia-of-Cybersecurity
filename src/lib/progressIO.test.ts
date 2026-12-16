import { describe, expect, it } from 'vitest';
import { buildExport, EXPORT_APP, EXPORT_VERSION, parseExport } from './progressIO';
import type { PublicProfile } from '@/types';

const allowed = { read: new Set(['e1', 'e2']), labs: new Set(['L1', 'ir-S01']) };
const user = { login: 'ali', fio: 'Ali V', yonalish: 'KB', kurs: 2, xp: 70, read: ['e1'], labs: ['ir-S01'], createdAt: 1 } as unknown as PublicProfile;

describe('progressIO', () => {
  it('eksport XP va parolni o‘z ichiga olmaydi', () => {
    const text = JSON.stringify(buildExport(user, ['e2'], new Date(0)));
    expect(text).not.toMatch(/"xp"|hash|salt/);
    expect(text).toContain(EXPORT_APP);
  });
  it('o‘z eksportini qaytarib o‘qiydi', () => {
    const r = parseExport(JSON.stringify(buildExport(user, ['e2'])), allowed);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.value).toMatchObject({ read: ['e1'], labs: ['ir-S01'], bookmarks: ['e2'], dropped: 0 });
  });
  it('noma’lum id larni tashlaydi va sanaydi', () => {
    const file = { app: EXPORT_APP, version: EXPORT_VERSION, read: ['e1', 'zzz'], labs: ['L1', 'bad'], bookmarks: [] };
    const r = parseExport(JSON.stringify(file), allowed);
    expect(r.ok && r.value.dropped).toBe(2);
  });
  it.each(['not json', '[]', '{"app":"x","version":1}', JSON.stringify({ app: EXPORT_APP, version: 99, read: [], labs: [] })])(
    'noto‘g‘ri fayl rad etiladi: %s',
    (text) => expect(parseExport(text, allowed).ok).toBe(false),
  );
  it('juda katta faylni rad etadi', () => expect(parseExport('x'.repeat(200_001), allowed).ok).toBe(false));
});
