import { describe, expect, it } from 'vitest';
import { makeItem, searchIndex } from './globalSearch';

const items = [
  makeItem('mavzu', 'Ransomware', 'Zararli dastur', '/mavzu/a'),
  makeItem('atama', 'Phishing', 'Aldov: ransomware tarqatishi mumkin', '/lugat?q=Phishing'),
  makeItem('kod', 'Hash namunasi', 'SHA-256', '/kod#CODE-01'),
  makeItem('mavzu', 'RSA', 'Ochiq kalit', '/mavzu/rsa'),
];

describe('searchIndex', () => {
  it('bo‘sh so‘rovga natija bermaydi', () => expect(searchIndex(items, '   ')).toEqual([]));
  it('nom bo‘yicha mos kelganni matndagidan yuqoriga qo‘yadi', () => {
    const r = searchIndex(items, 'ransom');
    expect(r[0]?.title).toBe('Ransomware');
    expect(r.map((x) => x.title)).toContain('Phishing');
  });
  it('registrga e’tibor bermaydi', () => expect(searchIndex(items, 'rsa')[0]?.title).toBe('RSA'));
  it('limitni hisobga oladi', () => expect(searchIndex(items, 'r', 1)).toHaveLength(1));
  it('mos kelmasa bo‘sh qaytaradi', () => expect(searchIndex(items, 'zzzz')).toEqual([]));
});
