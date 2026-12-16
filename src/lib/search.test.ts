import { describe, expect, it } from 'vitest';
import { matchesQuery, searchEntries, sortEntries } from './search';
import { entries, entriesOf } from '@/data/content';
import type { Entry } from '@/types';

const mk = (over: Partial<Entry>): Entry => ({ id: 'x', section: 'atk', n: 'X', yr: '2000', y: 2000, ta: '', ...over });

describe('matchesQuery', () => {
  const e = mk({ n: 'Heartbleed', t: 'Zaiflik', ta: 'OpenSSL xotira xatosi' });
  it('bo‘sh so‘rov hammasiga mos', () => expect(matchesQuery(e, '  ')).toBe(true));
  it('1–2 harf: nom boshidan', () => {
    expect(matchesQuery(e, 'h')).toBe(true);
    expect(matchesQuery(e, 'he')).toBe(true);
    expect(matchesQuery(e, 'e')).toBe(false);
  });
  it('3+ harf: tavsif ichidan ham topadi', () => {
    expect(matchesQuery(e, 'openssl')).toBe(true);
    expect(matchesQuery(e, 'bleed')).toBe(true);
  });
  it('registrga e’tibor bermaydi', () => expect(matchesQuery(e, 'HEART')).toBe(true));
});

describe('sortEntries', () => {
  const list = [mk({ id: 'b', n: 'B', y: 2010 }), mk({ id: 'a', n: 'A', y: 2020 }), mk({ id: 'c', n: 'C', y: 2000 })];
  it('alifbo', () => expect(sortEntries(list, 'alpha').map((e) => e.id)).toEqual(['a', 'b', 'c']));
  it('yil o‘sish', () => expect(sortEntries(list, 'year-asc').map((e) => e.id)).toEqual(['c', 'b', 'a']));
  it('yil kamayish', () => expect(sortEntries(list, 'year-desc').map((e) => e.id)).toEqual(['a', 'b', 'c']));
  it('asl ro‘yxatni o‘zgartirmaydi', () => {
    const copy = [...list];
    sortEntries(list, 'alpha');
    expect(list).toEqual(copy);
  });
});

describe('searchEntries (haqiqiy ma’lumot)', () => {
  it('filtrsiz hamma mavzuni qaytaradi', () => {
    expect(searchEntries(entries)).toHaveLength(entries.length);
  });
  it('mavjud bo‘lmagan so‘rov bo‘sh natija beradi', () => {
    expect(searchEntries(entriesOf('atk'), { query: 'zzzzqqq' })).toEqual([]);
  });
  it('harf bo‘yicha qidiruv faqat shu harfdan boshlanuvchilarni qaytaradi', () => {
    const res = searchEntries(entriesOf('atk'), { query: 'e' });
    expect(res.length).toBeGreaterThan(0);
    expect(res.every((r) => /(^|[^a-z0-9])e/i.test(r.n))).toBe(true);
  });
});
