import { describe, expect, it } from 'vitest';
import { CRYPTO_LABS, cryptoLabById, cryptoProgressId } from './cryptoLabs';
import { CALCULATORS } from '@/features/crypto/calculators/registry';

describe('kripto laboratoriyalar ma’lumoti', () => {
  it('12 ta noyob laboratoriya, har birida kalkulyator bor', () => {
    expect(CRYPTO_LABS).toHaveLength(12);
    expect(new Set(CRYPTO_LABS.map((l) => l.id)).size).toBe(12);
    for (const l of CRYPTO_LABS) expect(CALCULATORS[l.id], l.id).toBeDefined();
  });
  it('har savolning javob indeksi variantlar ichida, izohi bor', () => {
    for (const l of CRYPTO_LABS) {
      expect(l.quiz.answer, l.id).toBeGreaterThanOrEqual(0);
      expect(l.quiz.answer, l.id).toBeLessThan(l.quiz.options.length);
      expect(l.quiz.why.length, l.id).toBeGreaterThan(10);
      expect(new Set(l.quiz.options).size, l.id).toBe(l.quiz.options.length);
    }
  });
  it('yordamchilar', () => {
    expect(cryptoLabById('A7')?.id).toBe('A7');
    expect(cryptoLabById('Z')).toBeUndefined();
    expect(cryptoProgressId('A1')).toBe('crypto-A1');
  });
});
