import { describe, expect, it } from 'vitest';
import { normalizeText, sanitizeText } from './text';

describe('normalizeText', () => {
  it('apostrof turlarini bir xil qiladi', () => {
    expect(normalizeText('O‘zbek')).toBe(normalizeText("O'zbek"));
    expect(normalizeText('Oʻzbek')).toBe('ozbek');
  });
  it('bo‘sh qiymatlarni xavfsiz qayta ishlaydi', () => {
    expect(normalizeText(undefined)).toBe('');
    expect(normalizeText(null)).toBe('');
  });
});

describe('sanitizeText', () => {
  it('boshqaruv belgilari va ortiqcha bo‘shliqlarni olib tashlaydi', () => {
    expect(sanitizeText('  Ali \u0000  Valiyev\n ')).toBe('Ali Valiyev');
  });
  it('uzunlikni cheklaydi', () => {
    expect(sanitizeText('a'.repeat(500), 10)).toHaveLength(10);
  });
  it('HTML belgilarini o‘zgartirmaydi (chiqishda React escape qiladi)', () => {
    expect(sanitizeText('<b>x</b>')).toBe('<b>x</b>');
  });
});
