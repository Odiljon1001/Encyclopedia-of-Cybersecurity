import { describe, expect, it } from 'vitest';
import { changeCount, emptyOverrides, isEmpty, parseOverrides, serializeOverrides, validateNewEntry } from './overrides';
import type { NewEntry } from './overrides';

const good: NewEntry = { id: 'yangi-mavzu', section: 'proto', n: 'Nom', ta: 'Tavsif' };

describe('validateNewEntry', () => {
  it('to‘g‘ri mavzuni qabul qiladi', () => expect(validateNewEntry(good, new Set()).ok).toBe(true));
  it.each([
    ['ID juda qisqa', { ...good, id: 'ab' }],
    ['ID da katta harf', { ...good, id: 'Yangi' }],
    ['bo‘lim noto‘g‘ri', { ...good, section: 'zzz' as never }],
    ['nom bo‘sh', { ...good, n: '  ' }],
    ['tavsif bo‘sh', { ...good, ta: '' }],
    ['matn juda uzun', { ...good, qan: 'x'.repeat(5001) }],
  ])('rad etadi: %s', (_n, e) => expect(validateNewEntry(e as NewEntry, new Set()).ok).toBe(false));
  it('band ID ni rad etadi', () => expect(validateNewEntry(good, new Set(['yangi-mavzu'])).ok).toBe(false));
});

describe('overrides: «O‘zingizni tekshiring» (sv)', () => {
  it('sv juftligi fayldan o‘qiladi va saqlanganda yo‘qolmaydi', () => {
    const o = { ...emptyOverrides(), add: [{ ...good, sv: ['Savol?', 'Javob.'] as [string, string] }] };
    const r = parseOverrides(serializeOverrides(o));
    expect(r.ok && r.value.add[0]?.sv).toEqual(['Savol?', 'Javob.']);
  });
  it('yaroqsiz sv (matn yoki 3 element) e’tiborsiz qoldiriladi', () => {
    for (const sv of ['Savol? — Javob', ['a'], ['a', 'b', 'c'], [1, 2]]) {
      const r = parseOverrides(JSON.stringify({ version: 1, add: [{ ...good, sv }] }));
      expect(r.ok && r.value.add[0]?.sv).toBeUndefined();
    }
  });
});

describe('overrides fayli', () => {
  it('serialize → parse aylanma yo‘l', () => {
    const o = { ...emptyOverrides(), edit: { a1: { n: 'X' } }, add: [good], hide: ['b2'] };
    const r = parseOverrides(serializeOverrides(o));
    expect(r.ok && r.value).toEqual(o);
    expect(changeCount(o)).toBe(3);
    expect(isEmpty(emptyOverrides())).toBe(true);
  });
  it('ruxsat etilmagan maydonlarni tashlaydi', () => {
    const r = parseOverrides(JSON.stringify({ version: 1, edit: { a1: { n: 'X', logo: '<svg>', section: 'atk' } } }));
    expect(r.ok && r.value.edit['a1']).toEqual({ n: 'X' });
  });
  it('yaroqsiz yangi mavzularni tashlaydi', () => {
    const r = parseOverrides(JSON.stringify({ version: 1, add: [{ id: 'X', section: 'atk' }, good] }));
    expect(r.ok && r.value.add).toHaveLength(1);
  });
  it.each(['not json', '[]', '{"version":2}'])('noto‘g‘ri fayl: %s', (t) => expect(parseOverrides(t).ok).toBe(false));
  it('juda katta faylni rad etadi', () => expect(parseOverrides('x'.repeat(500_001)).ok).toBe(false));
});
